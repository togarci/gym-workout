import {
  newStudentFormSchema,
  type NewStudentField,
  type NewStudentFormErrors,
  type NewStudentFormValues,
} from '#shared/schemas/user';

export type { NewStudentField, NewStudentFormErrors, NewStudentFormValues };

export function validateNewStudentForm(form: NewStudentFormValues): NewStudentFormErrors {
  const result = newStudentFormSchema.safeParse(form);
  if (result.success) return {};

  return result.error.issues.reduce<NewStudentFormErrors>((acc, issue) => {
    const field = issue.path[0] as NewStudentField | undefined;
    if (field && !acc[field]) acc[field] = issue.message;
    return acc;
  }, {});
}

export function hasNewStudentFormErrors(errors: NewStudentFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

export default newStudentFormSchema;
