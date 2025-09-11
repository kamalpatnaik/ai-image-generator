import React from "react";
import { download } from "../assets";
import { downloadImage } from "../utils";

const Card = ({ _id, name, prompt, photo }) => {
  return (
    <div className="rounded-xl group relative shadow-card hover:shadow-cardhover card overflow-hidden">
      <img
        className="w-full h-auto object-cover rounded-xl"
        src={photo}
        alt={prompt}
      />

      <div className="group-hover:flex flex-col gap-2 hidden absolute bottom-0 left-0 right-0 bg-[#10131f]/80 p-3 rounded-b-xl">
        <p className="text-white text-sm font-medium leading-snug line-clamp-2">
          {prompt}
        </p>
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-green-600 flex justify-center items-center text-white text-sm font-bold uppercase shadow-md">
              {name[0]}
            </div>
            <p className="text-white text-xs tracking-wide">{name}</p>
          </div>

          <button
            className="p-1 rounded-full hover:bg-white/20 transition"
            type="button"
            onClick={() => downloadImage(_id, photo)}
          >
            <img
              className="w-5 h-5 object-contain invert"
              src={download}
              alt="download"
            />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Card;
