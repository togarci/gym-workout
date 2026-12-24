import * as Yup from 'yup';
import { ValidationError } from 'yup';

export type EditExerciseField = 'name' | 'muscleGroup';

export interface EditExerciseFormValues {
  name: string;
  muscleGroup: string;
}

export type EditExerciseFormErrors = Partial<Record<EditExerciseField, string>>;

const editExerciseFormSchema = Yup.object({
  name: Yup.string()
    .trim()
    .min(2, 'O nome do exercício deve ter no mínimo 2 caracteres')
    .required('Nome do exercício é obrigatório'),
  muscleGroup: Yup.string().trim().nullable(),
});

export function validateEditExerciseForm(form: EditExerciseFormValues): EditExerciseFormErrors {
  try {
    editExerciseFormSchema.validateSync(form, { abortEarly: false });
    return {};
  } catch (error) {
    if (!(error instanceof ValidationError)) return {};

    return error.inner.reduce<EditExerciseFormErrors>((acc, item) => {
      const field = item.path as EditExerciseField;
      if (field && !acc[field]) acc[field] = item.message;
      return acc;
    }, {});
  }
}

export function hasEditExerciseFormErrors(errors: EditExerciseFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

export default editExerciseFormSchema;
