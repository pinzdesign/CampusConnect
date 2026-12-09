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
}