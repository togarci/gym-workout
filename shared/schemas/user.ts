import { z } from 'zod';

export const registerUserSchema = z.object({
  userName: z.string().trim().min(1, 'Nome de usuário é obrigatório'),
  email: z.string().trim().min(1, 'E-mail é obrigatório').email('E-mail inválido'),
  password: z.string().min(6, 'A senha deve ter no mínimo 6 caracteres'),
  name: z.string().trim().optional(),
});

export type RegisterUserInput = z.infer<typeof registerUserSchema>;

export const createUserSchema = registerUserSchema;
export type CreateUserInput = z.infer<typeof createUserSchema>;

export const updateUserSchema = z
  .object({
    userName: z.string().trim().min(1, 'Nome de usuário inválido').optional(),
    email: z.string().trim().email('E-mail inválido').optional(),
    name: z.string().trim().optional(),
  })
  .refine(
    (data) => data.userName !== undefined || data.email !== undefined || data.name !== undefined,
    { message: 'Informe ao menos um campo para atualização.' }
  );

export type UpdateUserInput = z.infer<typeof updateUserSchema>;

export const signUpFormSchema = z
  .object({
    name: z.string().trim().optional().default(''),
    userName: z.string().trim().min(1, 'Nome de usuário é obrigatório'),
    email: z.string().trim().min(1, 'E-mail é obrigatório').email('E-mail inválido'),
    password: z
      .string()
      .min(1, 'Senha é obrigatória')
      .min(6, 'A senha deve ter no mínimo 6 caracteres'),
    confirmPassword: z.string().min(1, 'Confirme a sua senha'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não conferem',
    path: ['confirmPassword'],
  });

export type SignUpField = 'name' | 'userName' | 'email' | 'password' | 'confirmPassword';
export type SignUpFormValues = Record<SignUpField, string>;
export type SignUpFormErrors = Partial<Record<SignUpField, string>>;

export const newStudentFormSchema = signUpFormSchema;
export type NewStudentField = SignUpField;
export type NewStudentFormValues = Record<NewStudentField, string>;
export type NewStudentFormErrors = Partial<Record<NewStudentField, string>>;

export const editStudentFormSchema = z.object({
  name: z.string().trim().optional().default(''),
  userName: z.string().trim().min(1, 'Nome de usuário é obrigatório'),
  email: z.string().trim().min(1, 'E-mail é obrigatório').email('E-mail inválido'),
});

export type EditStudentField = 'name' | 'userName' | 'email';
export type EditStudentFormValues = Record<EditStudentField, string>;
export type EditStudentFormErrors = Partial<Record<EditStudentField, string>>;
