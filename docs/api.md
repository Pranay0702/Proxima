# API

All addresses start with `/api`. Every request needs the header `Authorization: Bearer <token>`, except those
marked **public**. Bodies are JSON, except where a photo is sent as form data.

Errors have the form `{ "message": "What went wrong" }`.

| Status | Meaning |
| --- | --- |
| 400 | Something in the request is missing or not valid |
| 401 | Not logged in, or the login has expired |
| 403 | Not allowed, such as messaging someone you are not connected with |
| 404 | It does not exist, or it is not yours |
| 409 | Already done, such as applying twice |

Lists marked *paged* return `nextCursor`. Send it back as `?cursor=` for the next page. It is `null` at the end.

## Login

| Method | Address | Purpose |
| --- | --- | --- |
| POST | `/auth/register` | Create an account (**public**) |
| POST | `/auth/login` | Get a token. `rememberMe: true` makes it last 30 days instead of 1 (**public**) |
| POST | `/auth/demo` | Get a token for the demo account, if there is one (**public**) |

## Members

| Method | Address | Purpose |
| --- | --- | --- |
| GET | `/users/profile` | Your own profile |
| PUT | `/users/upprofile` | Change your profile (form data, photos in `profileImage` and `coverImage`) |
| GET | `/users/list` | Find members with `search`, `location`, `industry`, `experience` |
| GET | `/users/:id` | Another member's profile |

## Posts

| Method | Address | Purpose |
| --- | --- | --- |
| GET | `/posts` | Newest posts, or one member's with `?author=` (*paged*) |
| POST | `/posts` | Write a post (form data: `content`, `image`) |
| PUT | `/posts/:id` | Edit your post |
| DELETE | `/posts/:id` | Delete your post |
| POST | `/posts/:id/like` | Like, or take the like back |
| POST | `/posts/:id/comment` | Comment |

## Connections

| Method | Address | Purpose |
| --- | --- | --- |
| POST | `/connections/:userId` | Send a request, or accept theirs |
| DELETE | `/connections/:userId` | Withdraw, ignore or remove |

## Messages

| Method | Address | Purpose |
| --- | --- | --- |
| GET | `/messages` | Your conversations |
| GET | `/messages/unread` | How many messages you have not read |
| GET | `/messages/:userId` | One conversation, newest first (*paged*) |
| POST | `/messages/:userId` | Send a message to a connection |
| PUT | `/messages/:userId/read` | Mark their messages as read |

## Jobs

| Method | Address | Purpose |
| --- | --- | --- |
| GET | `/jobs` | Open jobs, filtered by `search`, `type`, `workplace`. `?view=posted` or `applied` lists yours (*paged*) |
| POST | `/jobs` | Post a job |
| PATCH | `/jobs/:id` | Close or reopen your job with `isOpen` |
| DELETE | `/jobs/:id` | Delete your job and its applications |
| POST | `/jobs/:id/apply` | Apply, with an optional `note` |
| DELETE | `/jobs/:id/apply` | Withdraw your application |
| GET | `/jobs/:id/applicants` | Who applied to your job |

## Notifications

| Method | Address | Purpose |
| --- | --- | --- |
| GET | `/notifications` | Your latest 50 |
| PUT | `/notifications/read` | Mark all as read |
| PUT | `/notifications/:id/read` | Mark one as read |

## Front page

| Method | Address | Purpose |
| --- | --- | --- |
| GET | `/public/landing` | Totals, newest members and latest jobs (**public**) |

## Live events

Connect with Socket.IO to the server address without `/api`, passing the token as `auth: { token }`.

| Event | Direction | Data |
| --- | --- | --- |
| `notification` | from server | The new notification |
| `message` | from server | A message sent to you, or by you in another tab |
| `read` | from server | `by`, `readAt`: they read your messages |
| `unread` | from server | None: load your unread count again |
| `presence` | from server | `userId`, `online`: a connection came or went |
| `typing` | both ways | You send a member id and receive `userId` |
