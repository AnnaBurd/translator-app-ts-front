import * as yup from "yup";
import { ACCEPTED_IMAGE_TYPES } from "../../../utils/resizeImage";

/** Max size of the originally selected photo (it is compressed before the upload) */
const MAX_SELECTED_IMAGE_BYTES = 20 * 1024 * 1024;

export type InputValidationField =
  | "firstName"
  | "lastName"
  | "newEmail"
  | "currentPassword"
  | "newPassword"
  | "confirmDelete"
  | "selectedImage";

export const inputValidationSchema = yup.object({
  firstName: yup
    .string()
    .trim()
    .max(40, "First name must be 40 characters or less."),

  lastName: yup
    .string()
    .trim()
    .max(40, "Last name must be 40 characters or less."),

  newEmail: yup
    .string()
    .email("Please enter a valid email address (e.g. email@example.com)."),

  currentPassword: yup
    .string()
    .test(
      "is-not-empty-when-new-password",
      "Previous password is required when changing password.",
      function (value) {
        const { newPassword } = this.parent;
        if (!newPassword) return true;

        return value !== undefined && value !== null && value !== "";
      }
    ),

  newPassword: yup
    .string()
    .test(
      "is-not-empty-when-current-password",
      "New password is required when changing password.",
      function (value) {
        const { currentPassword } = this.parent;
        if (!currentPassword) return true;
        return value !== undefined && value !== null && value !== "";
      }
    )
    .test(
      "is-not-current-password",
      "New password cannot be the same as current password.",
      function (value) {
        const { currentPassword } = this.parent;
        if (!currentPassword) return true;
        return value !== this.parent.currentPassword;
      }
    ),

  confirmDelete: yup
    .string()
    .oneOf(
      ["", "delete profile"],
      "Please type 'delete profile' to confirm deletion, or leave blank."
    ),

  selectedImage: yup
    .mixed<File>()
    .transform((value) => (value as File[])[0])
    .test(
      "fileType",
      "Please select a PNG, JPEG or WebP image",
      (value) => {
        if (!value) return true; // attachment is optional

        // Some browsers do not report the type - let the resize step validate the file then
        return !value.type || ACCEPTED_IMAGE_TYPES.includes(value.type);
      }
    )
    // Note: the selected image is resized and compressed client-side before the upload, so large photos are fine here
    .test("fileSize", "Image file size must be less than 20MB", (value) => {
      if (!value) return true; // attachment is optional

      return value.size <= MAX_SELECTED_IMAGE_BYTES;
    }),
});
