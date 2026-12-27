import axios from 'axios';
import type {
  Applicant, AppNotification, ConnectionStatus, Conversation, Job, JobDraft, LandingData, Message, Post, User1,
} from '../interfaces/register.interface';

export const API_URL: string = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const clearSession = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('currentUser');
};

export const saveSession = (data: { token: string; user: unknown }) => {
  localStorage.setItem('token', data.token);
  localStorage.setItem('currentUser', JSON.stringify(data.user));
};

// An expired session sends the user back to the login page.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearSession();
      window.location.replace('/login');
    }
    return Promise.reject(error);
  },
);

export const errorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message ?? 'Cannot reach the server. Is the backend running?';
  }
  return 'Something went wrong';
};

export const register = (data: { username: string; email: string; password: string; location: string; jobTitle: string; description: string }) =>
  api.post('/auth/register', data);

export const login = (data: { username: string; password: string; rememberMe: boolean }) =>
  api.post('/auth/login', data);

export const demoLogin = () => api.post('/auth/demo');

export const getLanding = () => api.get<LandingData>('/public/landing');

export const getUserprofile = () => api.get<{ user: User1 }>('/users/profile');

export const getUserById = (id: string) => api.get<{ user: User1 }>(`/users/${id}`);

export const updateProfile = (data: FormData) => api.put<{ user: User1 }>('/users/upprofile', data);

export const getUsers = (
  params: { search?: string; location?: string; industry?: string; experience?: string },
  signal?: AbortSignal,
) => api.get<{ users: User1[] }>('/users/list', { params, signal });

export const getPosts = (params: { author?: string; cursor?: string | null }) =>
  api.get<{ posts: Post[]; nextCursor: string | null }>('/posts', { params });
export const createPost = (content: string, image: File | null) => {
  const data = new FormData();
  data.append('content', content);
  if (image) data.append('image', image);
  return api.post<{ post: Post }>('/posts', data);
};
export const editPost = (id: string, content: string) => api.put<{ post: Post }>(`/posts/${id}`, { content });
export const deletePost = (id: string) => api.delete(`/posts/${id}`);
export const likePost = (id: string) => api.post<{ likes: number; likedByUser: boolean }>(`/posts/${id}/like`);
export const commentPost = (id: string, message: string) => api.post<{ post: Post }>(`/posts/${id}/comment`, { message });

export const connectUser = (id: string) => api.post<{ connectionStatus: ConnectionStatus }>(`/connections/${id}`);
export const disconnectUser = (id: string) => api.delete<{ connectionStatus: ConnectionStatus }>(`/connections/${id}`);

export const getNotifications = () => api.get<{ notifications: AppNotification[] }>('/notifications');
export const markNotificationRead = (id: string) => api.put(`/notifications/${id}/read`);
export const markAllNotificationsRead = () => api.put('/notifications/read');

export const getConversations = () => api.get<{ conversations: Conversation[] }>('/messages');
export const getUnreadMessages = () => api.get<{ unread: number }>('/messages/unread');
export const getMessages = (userId: string, cursor?: string | null) =>
  api.get<{ messages: Message[]; nextCursor: string | null }>(`/messages/${userId}`, { params: { cursor } });
export const sendMessage = (userId: string, text: string) => api.post<{ message: Message }>(`/messages/${userId}`, { text });
export const markMessagesRead = (userId: string) => api.put(`/messages/${userId}/read`);

export type JobView = 'all' | 'applied' | 'posted';
export const getJobs = (
  params: { view: JobView; search?: string; type?: string; workplace?: string; cursor?: string | null },
  signal?: AbortSignal,
) => api.get<{ jobs: Job[]; nextCursor: string | null }>('/jobs', { params, signal });
export const createJob = (job: JobDraft) => api.post<{ job: Job }>('/jobs', job);
export const setJobOpen = (id: string, isOpen: boolean) => api.patch<{ job: Job }>(`/jobs/${id}`, { isOpen });
export const deleteJob = (id: string) => api.delete(`/jobs/${id}`);
export const applyToJob = (id: string, note: string) => api.post(`/jobs/${id}/apply`, { note });
export const withdrawApplication = (id: string) => api.delete(`/jobs/${id}/apply`);
export const getApplicants = (id: string) => api.get<{ applicants: Applicant[] }>(`/jobs/${id}/applicants`);
