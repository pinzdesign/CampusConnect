export interface User {
  id: number;
  name: string;
  email: string;
  institution_education_id: number;
  created_at?: string;
  updated_at?: string;
}

export interface LoginResponse {
  access_token: string;
  user: User;
}

export interface Post {
  id: number;
  title: string;
  content: string;
  user_id: number;
  institution_education_id: number;
  created_at: string;
  updated_at: string;
  likes_count: number;
  liked_by_me: boolean;
  comments_count: number;

  users: {
    id: number;
    name: string;
  };
}

export interface Comment {
  id: number;
  content: string;
  post_id: number;
  user_id: number;
  created_at: string;
  updated_at: string;
  users: {
    id: number;
    name: string;
  };
}

export interface CommunityUser {
  id: number;
  name: string;
}

export interface Conversation {
  id: number;
  user_one_id: number;
  user_two_id: number;
  created_at: string;
  other_user: CommunityUser | null;
}

export interface Message {
  id: number;
  conversation_id: number;
  sender_id: number;
  content: string;
  created_at: string;
}

export interface Institution {
  id: number;
  name: string;
}

export interface InstitutionEducation {
  id: number;
  educations: {
    id: number;
    name: string;
  };
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  institution_education_id: number;
}