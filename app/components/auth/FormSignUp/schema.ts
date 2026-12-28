import {
  signUpFormSchema,
  type SignUpField,
  type SignUpFormErrors,
  type SignUpFormValues,
} from '#shared/schemas/user';

export type { SignUpField, SignUpFormErrors, SignUpFormValues };

export function validateSignUpForm(form: SignUpFormValues): SignUpFormErrors {
  const result = signUpFormSchema.safeParse(form);
  if (result.success) return {};

  return result.error.issues.reduce<SignUpFormErrors>((acc, issue) => {
    const field = issue.path[0] as SignUpField | undefined;
    if (field && !acc[field]) acc[field] = issue.message;
    return acc;
  }, {});
}

export function hasSignUpFormErrors(errors: SignUpFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

export default signUpFormSchema;
