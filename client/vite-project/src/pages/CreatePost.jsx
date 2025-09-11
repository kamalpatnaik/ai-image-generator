import React, { useState } from "react";
import { FormField, Loader } from "../components";
import { preview } from "../assets";
import { useNavigate } from "react-router-dom";
import { getRandomPrompt } from "../utils";

const CreatePost = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    prompt: "",
    photo: "",
  });

  const [loading, setLoading] = useState(false);
  const [generatingImg, setGeneratingImg] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSurpriseMe = () => {
    const randomPrompt = getRandomPrompt(form.prompt);
    setForm({ ...form, prompt: randomPrompt });
  };

  // 🔹 Image Generation (Hugging Face)
  const generateImage = async () => {
    if (!form.prompt) return alert("Please enter a prompt");

    try {
      setGeneratingImg(true);

      const response = await fetch("http://localhost:8080/api/v1/hf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: form.prompt }),
      });

      const data = await response.json();

      if (data.photo) {
        setForm({ ...form, photo: `data:image/png;base64,${data.photo}` });
      } else {
        alert("No image generated");
      }
    } catch (err) {
      console.error("Frontend error:", err);
      alert("Error generating image");
    } finally {
      setGeneratingImg(false);
    }
  };

  // 🔹 Share to DB
  const handleSubmit = async (e) => {
  e.preventDefault();

  if (form.prompt && form.photo) {
    setLoading(true);
    try {
      
      const response = await fetch("http://localhost:8080/api/v1/post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,   
          prompt: form.prompt,
          photo: form.photo, 
        }),
      });

      if (response.ok) {
        await response.json();
        navigate("/");
      } else {
        const errorData = await response.json();
        console.error("Backend error:", errorData);
        alert("Failed to share post: " + errorData.message);
      }
    } catch (err) {
      console.error("Network/Server error:", err);
      alert("Something went wrong: " + err.message);
    } finally {
      setLoading(false);
    }
  } else {
    alert("Please generate an image with proper details");
  }
};

  return (
    <section className="max-w-7xl mx-auto">
      <div>
        <h1 className="font-extrabold text-[#22238] text-[32px]">
          Create New Post
        </h1>
        <p className="mt-2 text-[#666e75] text-[16px] max-w-[800px]">
          Create imaginative and visually stunning images through AI (Hugging Face)
        </p>
      </div>

      <form className="mt-16 max-w-3xl" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-5">
          <FormField
            LabelName="Name"
            type="text"
            name="name"
            placeholder="Enter name"
            value={form.name}
            handleChange={handleChange}
          />
          <FormField
            LabelName="Prompt"
            type="text"
            name="prompt"
            placeholder="Enter prompt"
            value={form.prompt}
            handleChange={handleChange}
            isSurpriseMe
            handleSurpriseMe={handleSurpriseMe}
          />

          {/* Image Box */}
          <div className="relative bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg w-64 p-3 h-64 flex justify-center items-center">
            {form.photo ? (
              <img
                src={form.photo}
                alt={form.prompt}
                className="w-full h-full object-contain"
              />
            ) : (
              <img
                src={preview}
                alt="preview"
                className="w-9/12 h-9/12 object-contain opacity-40"
              />
            )}

            {generatingImg && (
              <div className="absolute inset-0 flex justify-center items-center bg-[rgba(0,0,0,0.5)] rounded-lg z-10">
                <Loader className="w-8 h-8 animate-spin text-white" />
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 flex gap-5">
          <button
            type="button"
            className="text-white bg-blue-700 font-medium rounded-md text-sm px-5 py-2.5"
            onClick={generateImage}
            disabled={generatingImg}
          >
            {generatingImg ? "Generating..." : "Generate"}
          </button>

          <button
            type="submit"
            className="text-white bg-green-700 font-medium rounded-md text-sm px-5 py-2.5"
            disabled={loading}
          >
            {loading ? "Sharing..." : "Share"}
          </button>
        </div>
      </form>
    </section>
  );
};

export default CreatePost;
