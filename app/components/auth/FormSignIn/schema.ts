import * as Yup from 'yup';
import { ValidationError } from 'yup';

export type SignInField = 'userName' | 'password';

export type SignInFormValues = Record<SignInField, string>;

export type SignInFormErrors = Partial<Record<SignInField, string>>;

const signInFormSchema = Yup.object({
  userName: Yup.string().trim().required('Nome de usuário é obrigatório'),
  password: Yup.string().required('Senha é obrigatória'),
});

export function validateSignInForm(form: SignInFormValues): SignInFormErrors {
  try {
    signInFormSchema.validateSync(form, { abortEarly: false });
    return {};
  } catch (error) {
    if (!(error instanceof ValidationError)) return {};

    return error.inner.reduce<SignInFormErrors>((acc, item) => {
      const field = item.path as SignInField;
      if (field && !acc[field]) acc[field] = item.message;
      return acc;
    }, {});
  }
}

export function hasSignInFormErrors(errors: SignInFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

export default signInFormSchema;
