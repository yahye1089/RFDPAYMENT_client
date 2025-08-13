import { useState, useEffect } from "react";
import {
  Card,
  CardBody,
  Avatar,
  Typography,
  Input,
  Button,
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
} from "@material-tailwind/react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    rfidTag: "",
    password: "",
  });

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const storedUser = JSON.parse(sessionStorage.getItem("user"));
        if (!storedUser) {
          navigate("/auth/sign-in");
          return;
        }

        const userId = storedUser._id;
        const token = sessionStorage.getItem("token");

        const response = await axios.get(`http://localhost:5000/api/users/get-by-id/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setUser(response.data);
        setFormData({
          name: response.data.name || "",
          email: response.data.email || "",
          phone: response.data.phone || "",
          rfidTag: response.data.rfidTag || "",
          password: "",
        });

      } catch (error) {
        console.error("Failed to fetch user data:", error);
      }
    };

    fetchUser();
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setImageFile(e.target.files[0]); // Set the selected file
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = sessionStorage.getItem("token");
      const updatedData = new FormData();

      // Append form data
      Object.keys(formData).forEach((key) => {
        if (formData[key]) {
          updatedData.append(key, formData[key]);
        }
      });

      // Append image file if selected
      if (imageFile) {
        updatedData.append("image", imageFile);
      }

      const response = await axios.put(
        `http://localhost:5000/api/users/update/${user._id}`,
        updatedData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      sessionStorage.setItem("user", JSON.stringify(response.data.user));

      setOpen(true); // Show success popup
    } catch (error) {
      console.error("Profile update failed:", error.response?.data || error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Success Popup */}
      <Dialog open={open} handler={() => setOpen(false)}>
        <DialogHeader>Profile Updated</DialogHeader>
        <DialogBody>Your profile has been updated successfully!</DialogBody>
        <DialogFooter>
          <Button onClick={() => setOpen(false)}>Close</Button>
        </DialogFooter>
      </Dialog>

      {/* Profile Form */}
      <Card className="mx-3 mt-8 mb-6 lg:mx-4 border border-blue-gray-100">
        <CardBody className="p-4">
          <div className="flex items-center gap-6">
            <Avatar
              src={user?.image ? `http://localhost:5000${user.image}` : "/img/default-avatar.png"}
              alt="Profile"
              size="xl"
              variant="rounded"
              className="rounded-lg shadow-lg shadow-blue-gray-500/40"
            />
            <div>
              <Typography variant="h5" color="blue-gray">
                {user?.name || "User"}
              </Typography>
              <Typography variant="small" className="text-blue-gray-600">
                Update your profile details below
              </Typography>
            </div>
          </div>

          <form className="mt-6 grid gap-4" onSubmit={handleSubmit} encType="multipart/form-data">
            <Input type="text" name="name" value={formData.name} onChange={handleChange} label="Full Name" required />
            <Input type="email" name="email" value={formData.email} onChange={handleChange} label="Email Address" required />
            <Input type="text" name="phone" value={formData.phone} onChange={handleChange} label="Phone Number" required />
            <Input type="text" name="rfidTag" value={formData.rfidTag} onChange={handleChange} label="RFID Tag" />
           
            <Input type="file" accept="image/*" onChange={handleFileChange} label="Profile Image" />

            <Button type="submit" fullWidth disabled={loading}>
              {loading ? "Updating..." : "Update Profile"}
            </Button>
          </form>
        </CardBody>
      </Card>
    </>
  );
}

export default Profile;
