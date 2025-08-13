import { useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { Card, Input, Checkbox, Button, Typography } from "@material-tailwind/react";
import { Link, useNavigate } from "react-router-dom";

export function SignUp() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    rfidTag: "",
    image: null,
    agree: false,
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    if (type === "file") {
      setFormData({ ...formData, image: files[0] });
    } else if (type === "checkbox") {
      setFormData({ ...formData, [name]: checked });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name) newErrors.name = "Name is required";
    if (!formData.email) newErrors.email = "Email is required";
    if (!formData.phone) newErrors.phone = "Phone number is required";
    if (!formData.password) newErrors.password = "Password is required";
    if (!formData.image) newErrors.image = "Image is required";
    if (!formData.rfidTag) newErrors.rfidTag = "RFID Tag is required";


    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.agree) {
      Swal.fire("Error", "You must agree to the terms and conditions", "error");
      return;
    }

    if (!validateForm()) return;

    const formDataToSend = new FormData();
    formDataToSend.append("name", formData.name);
    formDataToSend.append("email", formData.email);
    formDataToSend.append("phone", formData.phone);
    formDataToSend.append("password", formData.password);
    formDataToSend.append("image", formData.image);
    formDataToSend.append("rfidTag", formData.rfidTag);



    try {
      setLoading(true);

      const response = await axios.post("http://localhost:5000/api/users/register", formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      Swal.fire("Success", "Registered successfully!", "success");

      navigate("/auth/sign-in");
    } catch (error) {
      console.error("Registration error:", error);
     
      Swal.fire("Error", error.response?.data?.message || error.response?.data?.error || "Registration failed", "error");

    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="m-8 flex">
      <div className="w-2/5 h-full hidden lg:block">
        <img src="/img/pattern.png" className="h-full w-full object-cover rounded-3xl" alt="Background" />
      </div>
      <div className="w-full lg:w-3/5 flex flex-col items-center justify-center">
        <div className="text-center">
          <Typography variant="h2" className="font-bold mb-4">Join Us Today</Typography>
          <Typography variant="paragraph" color="blue-gray" className="text-lg font-normal">
            Enter your details and upload your image to register.
          </Typography>
        </div>
        <form onSubmit={handleSubmit} className="mt-8 mb-2 mx-auto w-80 max-w-screen-lg lg:w-1/2">
          <div className="mb-4 flex flex-col gap-6">
            <Input
              size="lg"
              name="name"
              type="text"
              placeholder="Your Name"
              onChange={handleChange}
              required
              className="!border-t-blue-gray-200 focus:!border-t-gray-900"
            />
            {errors.name && <Typography color="red">{errors.name}</Typography>}

            <Input
              size="lg"
              name="email"
              type="email"
              placeholder="name@mail.com"
              onChange={handleChange}
              required
              className="!border-t-blue-gray-200 focus:!border-t-gray-900"
            />
            {errors.email && <Typography color="red">{errors.email}</Typography>}

            <Input
              size="lg"
              name="phone"
              type="text"
              placeholder="Phone Number"
              onChange={handleChange}
              required
              className="!border-t-blue-gray-200 focus:!border-t-gray-900"
            />
            {errors.phone && <Typography color="red">{errors.phone}</Typography>}

            <Input
              size="lg"
              name="password"
              type="password"
              placeholder="Password"
              onChange={handleChange}
              required
              className="!border-t-blue-gray-200 focus:!border-t-gray-900"
            />
            {errors.password && <Typography color="red">{errors.password}</Typography>}

            <Input
              size="lg"
              name="image"
              type="file"
              accept="image/*"
              onChange={handleChange}
              required
              className="!border-t-blue-gray-200 focus:!border-t-gray-900"
            />
            {errors.image && <Typography color="red">{errors.image}</Typography>}

            <Input
  size="lg"
  name="rfidTag"
  type="text"
  placeholder="RFID Tag"
  onChange={handleChange}
  required
  className="!border-t-blue-gray-200 focus:!border-t-gray-900"
/>
{errors.rfidTag && <Typography color="red">{errors.rfidTag}</Typography>}

          </div>

          <Checkbox
            name="agree"
            checked={formData.agree}
            onChange={handleChange}
            label={
              <Typography variant="small" color="gray" className="flex items-center">
                I agree to the &nbsp;
                <a href="#" className="text-black underline hover:text-gray-900">Terms and Conditions</a>
              </Typography>
            }
            containerProps={{ className: "-ml-2.5" }}
          />

          <Button type="submit" className="mt-6" fullWidth disabled={loading}>
            {loading ? "Registering..." : "Register Now"}
          </Button>

          <Typography variant="paragraph" className="text-center text-blue-gray-500 font-medium mt-4">
            Already have an account?
            <Link to="/auth/sign-in" className="text-gray-900 ml-1">Sign in</Link>
          </Typography>
        </form>
      </div>
    </section>
  );
}

export default SignUp;
