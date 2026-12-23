import * as Yup from 'yup';
import { ValidationError } from 'yup';

export type SignUpField = 'name' | 'userName' | 'email' | 'password' | 'confirmPassword';

export type SignUpFormValues = Record<SignUpField, string>;

export type SignUpFormErrors = Partial<Record<SignUpField, string>>;

const signUpFormSchema = Yup.object({
  name: Yup.string().trim(),
  userName: Yup.string().trim().required('Nome de usuário é obrigatório'),
  email: Yup.string().trim().email('E-mail inválido').required('E-mail é obrigatório'),
  password: Yup.string().min(6, 'A senha deve ter no mínimo 6 caracteres').required('Senha é obrigatória'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password')], 'As senhas não conferem')
    .required('Confirme a sua senha'),
});

export function validateSignUpForm(form: SignUpFormValues): SignUpFormErrors {
  try {
    signUpFormSchema.validateSync(form, { abortEarly: false });
    return {};
  } catch (error) {
    if (!(error instanceof ValidationError)) return {};

    return error.inner.reduce<SignUpFormErrors>((acc, item) => {
      const field = item.path as SignUpField;
      if (field && !acc[field]) acc[field] = item.message;
      return acc;
    }, {});
  }
}

export function hasSignUpFormErrors(errors: SignUpFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

export default signUpFormSchema;
