export interface User__ {
     username: string;
     email: string;
     location: string;
     jobTitle: string;
     description: string;
     password: string;
     confirmPassword: string;}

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
     image?: string;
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
