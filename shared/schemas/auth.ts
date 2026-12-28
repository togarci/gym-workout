import { z } from 'zod';

export const loginSchema = z.object({
  userName: z.string().trim().min(1, 'Nome de usuário é obrigatório'),
  password: z.string().min(1, 'Senha é obrigatória'),
  personal: z.boolean().optional().default(false),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const signInFormSchema = z.object({
  userName: z.string().trim().min(1, 'Nome de usuário é obrigatório'),
  password: z.string().min(1, 'Senha é obrigatória'),
});

export type SignInField = 'userName' | 'password';
export type SignInFormValues = z.infer<typeof signInFormSchema>;
export type SignInFormErrors = Partial<Record<SignInField, string>>;
