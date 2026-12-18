// import * as yup from "yup";
// import { inputValidationSchema } from "./FormDataValidation";

// export type FormData = yup.InferType<typeof inputValidationSchema>;

export type FormDataType = {
  firstName?: string;
  lastName?: string;
  newEmail?: string;
  currentPassword?: string;
  newPassword?: string;
  confirmDelete?: string;
  selectedImage?: File;
};
