import { getUserPhotoUrl } from "../../../utils/userPhoto";

type ProfilePhotoProps = {
  photoUrl?: string;
  name?: string;
};

const ProfilePhoto: React.FC<ProfilePhotoProps> = ({ photoUrl, name }) => {
  const imgUrl = getUserPhotoUrl(photoUrl, name);

  return (
    <img
      alt="User profile picture"
      src={imgUrl}
      className="h-10 w-10 rounded-full object-cover"
    />
  );
};

export default ProfilePhoto;
