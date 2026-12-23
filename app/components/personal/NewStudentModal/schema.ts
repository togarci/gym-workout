import * as Yup from 'yup';
import { ValidationError } from 'yup';

export type NewStudentField = 'name' | 'userName' | 'email' | 'password' | 'confirmPassword';

export type NewStudentFormValues = Record<NewStudentField, string>;

export type NewStudentFormErrors = Partial<Record<NewStudentField, string>>;

const newStudentFormSchema = Yup.object({
  name: Yup.string().trim(),
  userName: Yup.string().trim().required('Nome de usuário é obrigatório'),
  email: Yup.string().trim().email('E-mail inválido').required('E-mail é obrigatório'),
  password: Yup.string()
    .min(6, 'A senha deve ter no mínimo 6 caracteres')
    .required('Senha é obrigatória'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password')], 'As senhas não conferem')
    .required('Confirme a senha'),
});

export function validateNewStudentForm(form: NewStudentFormValues): NewStudentFormErrors {
  try {
    newStudentFormSchema.validateSync(form, { abortEarly: false });
    return {};
  } catch (error) {
    if (!(error instanceof ValidationError)) return {};

    return error.inner.reduce<NewStudentFormErrors>((acc, item) => {
      const field = item.path as NewStudentField;
      if (field && !acc[field]) acc[field] = item.message;
      return acc;
    }, {});
  }
}

export function hasNewStudentFormErrors(errors: NewStudentFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

export default newStudentFormSchema;
