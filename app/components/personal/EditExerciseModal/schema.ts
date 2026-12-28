import {
  editExerciseFormSchema,
  type EditExerciseField,
  type EditExerciseFormErrors,
  type EditExerciseFormValues,
} from '#shared/schemas/exercise';

export type { EditExerciseField, EditExerciseFormErrors, EditExerciseFormValues };

export function validateEditExerciseForm(form: EditExerciseFormValues): EditExerciseFormErrors {
  const result = editExerciseFormSchema.safeParse(form);
  if (result.success) return {};

  return result.error.issues.reduce<EditExerciseFormErrors>((acc, issue) => {
    const field = issue.path[0] as EditExerciseField | undefined;
    if (field && !acc[field]) acc[field] = issue.message;
    return acc;
  }, {});
}

export function hasEditExerciseFormErrors(errors: EditExerciseFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

export default editExerciseFormSchema;
