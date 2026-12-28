import {
  updateWeightFormSchema,
  type UpdateWeightField,
  type UpdateWeightFormErrors,
  type UpdateWeightFormValues,
} from '#shared/schemas/workout-exercise';

export type { UpdateWeightField, UpdateWeightFormErrors, UpdateWeightFormValues };

export function validateUpdateWeightForm(form: UpdateWeightFormValues): UpdateWeightFormErrors {
  const result = updateWeightFormSchema.safeParse(form);
  if (result.success) return {};

  return result.error.issues.reduce<UpdateWeightFormErrors>((acc, issue) => {
    const field = issue.path[0] as UpdateWeightField | undefined;
    if (field && !acc[field]) acc[field] = issue.message;
    return acc;
  }, {});
}

export function hasUpdateWeightFormErrors(errors: UpdateWeightFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

export default updateWeightFormSchema;
