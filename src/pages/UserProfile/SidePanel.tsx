import ErrorNotification from "../Editor/TextEditor/Notifications/ErrorNotification";
import { FieldErrors, UseFormRegister } from "react-hook-form";
import { FormDataType } from "./Form/FormDataType";
import { useEffect, useState } from "react";

import { getUserPhotoUrl } from "../../utils/userPhoto";
import { ACCEPTED_IMAGE_TYPES } from "../../utils/resizeImage";

type SidePanelProps = {
  firstName: string;
  lastName: string;
  email: string;
  registeredSince: Date;
  photoUrl: string;
  uploadedPhotos: FileList | undefined;
  registerFormFields: UseFormRegister<FormDataType>;
  formErrors: FieldErrors<FormDataType>;
};

const SidePanel: React.FC<SidePanelProps> = ({
  firstName,
  lastName,
  email,
  photoUrl,
  registeredSince,
  uploadedPhotos,
  registerFormFields,
  formErrors,
}) => {
  // Note: the selected image is resized/compressed right before the upload (see Profile.tsx), here the original file is previewed
  const selectedPhoto =
    uploadedPhotos && uploadedPhotos.length > 0 ? uploadedPhotos[0] : null;
  const [selectedPhotoPreviewUrl, setSelectedPhotoPreviewUrl] = useState("");

  useEffect(() => {
    if (!selectedPhoto) {
      setSelectedPhotoPreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(selectedPhoto);
    setSelectedPhotoPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedPhoto]);

  const currentPhotoUrl = getUserPhotoUrl(photoUrl, firstName, "ffffff");

  return (
    <div className="flex h-full flex-col items-center justify-between gap-12">
      <div className="flex flex-col items-center justify-start">
        <p className="whitespace-no-wrap -mb-.5 text-center text-2xl font-bold tracking-tight text-slate-700">
          {firstName} {lastName}
        </p>
        <span className="mb-8 text-xs font-light tracking-wide text-[--color-primary]">
          {email}
        </span>
        <div className="mb-3 h-24 w-24">
          <img
            className="h-full w-full rounded-full"
            src={selectedPhotoPreviewUrl || currentPhotoUrl}
            alt="profile photo preview"
          />
        </div>
        <label
          htmlFor="photo-upload"
          className="inline-block cursor-pointer rounded-md border border-indigo-400 bg-indigo-400 px-3 py-1.5 text-xs font-normal text-white transition hover:bg-transparent hover:text-indigo-400 focus:outline-none focus:ring active:text-indigo-300 disabled:pointer-events-none disabled:border-slate-200 disabled:bg-slate-200"
        >
          <input
            id="photo-upload"
            type="file"
            accept={ACCEPTED_IMAGE_TYPES.join(", ")}
            multiple={false}
            {...registerFormFields("selectedImage")}
            // onChange={handlePhotoUpload}
            className="hidden"
          />
          Upload New Photo
        </label>
        <div className="mt-2">
          <ErrorNotification
            message={formErrors.selectedImage?.message || ""}
          />
        </div>
      </div>
      <div className="text-sm text-slate-600  ">
        Member since:{" "}
        <span className="font-bold tracking-tight">
          {registeredSince.toLocaleDateString()}
        </span>
      </div>
    </div>
  );
};

export default SidePanel;
