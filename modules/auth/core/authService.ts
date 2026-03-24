import { client } from '../../../api/httpClient';
import type { AuthTokens } from './tokenStore';

type UserLoginResponseDto = {
   access_token: string;
   refresh_token: string;
   token_type?: string;
};

type CreateUserResponseDto = {
   uuid: string;
   username: string;
   email: string;
   access_token: string;
   refresh_token: string;
};

export type LoginInput = {
   email: string;
   password: string;
};

export type SignupInput = {
   name: string;
   email: string;
   password: string;
};

function toTokens(data: {
   access_token: string;
   refresh_token: string;
}): AuthTokens {
   return { accessToken: data.access_token, refreshToken: data.refresh_token };
}

export async function login(input: LoginInput): Promise<AuthTokens> {
   const body = new URLSearchParams();
   body.append('username', input.email);
   body.append('password', input.password);

   const res = await client.post<UserLoginResponseDto>(
      '/auth/user/login',
      body,
      {
         headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      }
   );
   return toTokens(res.data);
}

export async function signup(input: SignupInput): Promise<{
   tokens: AuthTokens;
   user: { uuid: string; username: string; email: string };
}> {
   const res = await client.post<CreateUserResponseDto>('/auth/register', {
      username: input.name,
      email: input.email,
      password: input.password
   });

   return {
      tokens: toTokens(res.data),
      user: {
         uuid: res.data.uuid,
         username: res.data.username,
         email: res.data.email
      }
   };
}

export async function logout(): Promise<void> {
   await client.post('/auth/logout');
}
