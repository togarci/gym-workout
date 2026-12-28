import {
  signInFormSchema,
  type SignInField,
  type SignInFormErrors,
  type SignInFormValues,
} from '#shared/schemas/auth';

export type { SignInField, SignInFormErrors, SignInFormValues };

export function validateSignInForm(form: SignInFormValues): SignInFormErrors {
  const result = signInFormSchema.safeParse(form);
  if (result.success) return {};

  return result.error.issues.reduce<SignInFormErrors>((acc, issue) => {
    const field = issue.path[0] as SignInField | undefined;
    if (field && !acc[field]) acc[field] = issue.message;
    return acc;
  }, {});
}

export function hasSignInFormErrors(errors: SignInFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

export default signInFormSchema;
