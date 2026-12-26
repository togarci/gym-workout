import * as Yup from 'yup';
import { ValidationError } from 'yup';

export type UpdateWeightField = 'weight';

export interface UpdateWeightFormValues {
  weight: string;
}

export type UpdateWeightFormErrors = Partial<Record<UpdateWeightField, string>>;

const updateWeightFormSchema = Yup.object({
  weight: Yup.string()
    .trim()
    .max(20, 'O peso deve ter no máximo 20 caracteres')
    .nullable(),
});

export function validateUpdateWeightForm(form: UpdateWeightFormValues): UpdateWeightFormErrors {
  try {
    updateWeightFormSchema.validateSync(form, { abortEarly: false });
    return {};
  } catch (error) {
    if (!(error instanceof ValidationError)) return {};

    return error.inner.reduce<UpdateWeightFormErrors>((acc, item) => {
      const field = item.path as UpdateWeightField;
      if (field && !acc[field]) acc[field] = item.message;
      return acc;
    }, {});
  }
}

export function hasUpdateWeightFormErrors(errors: UpdateWeightFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

export default updateWeightFormSchema;
