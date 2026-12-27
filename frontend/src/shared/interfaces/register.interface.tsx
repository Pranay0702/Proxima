export interface User__ {
     username: string;
     email: string;
     location: string;
     jobTitle: string;
     description: string;
     password: string;
     confirmPassword: string;}

export interface Message {
     id: string;
     from: string;
     to: string;
     text: string;
     readAt: string | null;
     createdAt: string;
}

export interface Conversation {
     user: { id: string; name: string; title: string | null; avatar: string | null };
     canMessage: boolean;
     online: boolean;
     lastMessage: Message | null;
     unread: number;
}

export interface JobDraft {
     title: string;
     company: string;
     location: string;
     type: string;
     workplace: string;
     description: string;
}

export interface Job extends JobDraft {
     id: string;
     isOpen: boolean;
     createdAt: string;
     postedBy: { id: string | null; name: string };
     isMine: boolean;
     applied: boolean;
     applicantCount: number | null;
}

export interface Applicant {
     id: string;
     name: string;
     title: string | null;
     avatar: string | null;
     note: string;
     createdAt: string;
}

export interface LandingData {
     memberCount: number;
     postCount: number;
     connectionCount: number;
     jobCount: number;
     demoAvailable: boolean;
     jobs: Pick<Job, 'id' | 'title' | 'company' | 'location' | 'type' | 'workplace' | 'createdAt'>[];
     members: { id: string; name: string; title: string | null; avatar: string | null }[];
}

export interface AppNotification {
     id: string;
     actorId: string | null;
     type: string;
     title: string;
     message: string;
     isRead: boolean;
     createdAt: string;
}

export type ConnectionStatus = 'none' | 'pending' | 'incoming' | 'connected';

export interface Experience {
     id: string;
     title: string;
     company: string;
     duration: string;
     description: string;
}

export interface Education {
     id: string;
     degree: string;
     institution: string;
     year: string;
}

export interface User1 {
     _id: string;
     username: string;
     email?: string;
     location?: string;
     jobTitle?: string;
     description?: string;

     profileImage?: string;
     coverImage?: string;
     company?: string;
     phone?: string;
     website?: string;
     skills: string[];
     connectionCount?: number;
     connectionStatus?: ConnectionStatus;

     experience: Experience[];
     education: Education[];

     createdAt?: string;
     updatedAt?: string;
}

export interface Post {
     id: string;      
     content: string;
     image: string | null;
     editedAt: string | null;
     likes: number;
     comments: number;
     createdAt: string;
     author: {
          id: string | null;
          name: string;
          avatar?: string;
          title?: string;
          company?: string;
     };
     commentsList?: Comment[];
     likedByUser?: boolean; 
}

export interface Comment {
     id: string;
     authorId: string | null;
     authorName: string;
     message: string;
}
