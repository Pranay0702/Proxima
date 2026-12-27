# Architecture

- [The parts](#the-parts)
- [Data model](#data-model)
- [Logging in](#logging-in)
- [Sending a message](#sending-a-message)
- [Connecting with someone](#connecting-with-someone)
- [Decisions worth knowing](#decisions-worth-knowing)

## The parts

```mermaid
flowchart TB
    subgraph Browser
        Pages[Pages and components]
        ApiFile["config/api.tsx<br>all HTTP calls"]
        SocketFile["realtime/socket.ts<br>one live connection"]
        Pages --> ApiFile
        SocketFile --> Pages
    end
    subgraph Backend
        Routes --> Auth[Login check]
        Auth --> Controllers
        Controllers --> Models
        Controllers --> Realtime["realtime.js"]
    end
    ApiFile -- HTTP --> Routes
    Realtime <-- WebSocket --> SocketFile
    Models --> Mongo[(MongoDB)]
    Controllers --> Storage["Photos: local folder<br>or Cloudinary"]
```

Data is only ever changed over HTTP. The live connection announces changes that are already saved, so a dropped
connection never loses anything: the page reloads what it needs when it reconnects. "Typing" is the one event
the browser sends over the live connection, because it is never stored.

## Data model

```mermaid
erDiagram
    USER ||--o{ POST : writes
    USER ||--o{ CONNECTION : "requests or receives"
    USER ||--o{ MESSAGE : "sends or receives"
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ JOB : posts
    USER ||--o{ APPLICATION : submits
    JOB ||--o{ APPLICATION : collects
    POST ||--o{ COMMENT : contains

    USER {
        string username UK
        string email UK
        string password "bcrypt hash"
        list skills
        list experience
        list education
        bool isDemo
    }
    POST {
        id author FK
        string content
        string image
        int likes
        list likedBy
        date editedAt
    }
    COMMENT {
        id author FK
        string message
    }
    CONNECTION {
        string pair UK "both ids, sorted"
        id from FK
        id to FK
        string status "pending or accepted"
    }
    MESSAGE {
        string pair "same key as the connection"
        id from FK
        id to FK
        string text
        date readAt
    }
    NOTIFICATION {
        id user FK
        id actor FK
        string type
        bool isRead
    }
    JOB {
        id postedBy FK
        string title
        string type
        string workplace
        bool isOpen
    }
    APPLICATION {
        id job FK
        id applicant FK
        string note
    }
```

Comments are stored inside their post. Everything else has its own collection.

## Logging in

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as API
    participant D as MongoDB
    B->>A: POST /api/auth/login (username, password)
    A->>D: Find the member
    D-->>A: Member with password hash
    A->>A: Compare the password with the hash
    A-->>B: Signed token, valid for 1 or 30 days
    B->>A: Later requests carry the token
    A->>A: Check the signature and expiry
    A-->>B: Data, or 401 if the token is not valid
    Note over B: A 401 sends the member back to the login page
```

## Sending a message

```mermaid
sequenceDiagram
    participant S as Sender
    participant A as API
    participant D as MongoDB
    participant R as Receiver
    S-->>R: "typing" (live, not stored)
    S->>A: POST /api/messages/:userId
    A->>D: Are these two connected?
    D-->>A: Yes
    A->>D: Save the message
    A-->>S: 201 Created
    A-->>R: "message" (live)
    R->>A: PUT /api/messages/:userId/read
    A->>D: Set readAt
    A-->>S: "read" (live), shown as Seen
```

## Connecting with someone

```mermaid
stateDiagram-v2
    [*] --> None
    None --> Pending: send request
    Pending --> None: withdraw or ignore
    Pending --> Connected: accept
    Connected --> None: remove
```

Sending a request to someone who already asked you accepts theirs instead.

## Decisions worth knowing

- **One record per pair.** A connection stores both member ids, sorted, in a unique `pair` field. MongoDB itself
  refuses a duplicate, even if both people press Connect at the same moment.
- **Likes cannot be counted twice.** Each like only applies if the member is not yet in `likedBy`, in a single
  database step. Job applications use a unique index for the same reason.
- **Paging uses the last item, not a page number.** New posts arriving while someone scrolls cannot cause repeats
  or gaps.
- **Private fields are removed on the server.** Other members never receive an email address or phone number.
- **Uploads are renamed.** The file ending comes from a list of allowed image types, never from the original name.
- **Live events go to one member's own channel.** The server picks the channel from the login token, so a browser
  cannot ask for somebody else's messages.

### Known limits

- Live events work with a single backend process. Running several would need the
  [Socket.IO Redis adapter](https://socket.io/docs/v4/redis-adapter/).
- Login attempts are not limited yet, and there is no password reset.
- There are no automated tests in the repository yet.
