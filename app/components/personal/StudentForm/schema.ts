import {
  editStudentFormSchema,
  newStudentFormSchema,
  type EditStudentField,
  type EditStudentFormErrors,
  type EditStudentFormValues,
  type NewStudentField,
  type NewStudentFormErrors,
  type NewStudentFormValues,
} from '#shared/schemas/user';

export type {
  EditStudentField,
  EditStudentFormErrors,
  EditStudentFormValues,
  NewStudentField,
  NewStudentFormErrors,
  NewStudentFormValues,
};

export function validateCreateStudentForm(form: NewStudentFormValues): NewStudentFormErrors {
  const result = newStudentFormSchema.safeParse(form);
  if (result.success) return {};

  return result.error.issues.reduce<NewStudentFormErrors>((acc, issue) => {
    const field = issue.path[0] as NewStudentField | undefined;
    if (field && !acc[field]) acc[field] = issue.message;
    return acc;
  }, {});
}

export function validateEditStudentForm(form: EditStudentFormValues): EditStudentFormErrors {
  const result = editStudentFormSchema.safeParse(form);
  if (result.success) return {};

  return result.error.issues.reduce<EditStudentFormErrors>((acc, issue) => {
    const field = issue.path[0] as EditStudentField | undefined;
    if (field && !acc[field]) acc[field] = issue.message;
    return acc;
  }, {});
}

export function hasStudentFormErrors(
  errors: NewStudentFormErrors | EditStudentFormErrors
): boolean {
  return Object.keys(errors).length > 0;
}
