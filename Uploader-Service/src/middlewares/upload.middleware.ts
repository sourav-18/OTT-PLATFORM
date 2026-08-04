import multer from "multer";
// import path from "path";

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, "uploads/");
  },

  filename: (_req, file, cb) => {
    const uniqueName =
      `${Date.now()}-${Math.round(Math.random() * 1e9)}` +
      file.originalname;

    cb(null, uniqueName);
  },
});

// const fileFilter: multer.Options["fileFilter"] = (_req, file, cb) => {
//   if (file.mimetype.startsWith("video/")) {
//     cb(null, true);
//   } else {
//     cb(new Error("Only video files are allowed"));
//   }
// };

// export const uploadVideo = multer({
//   storage,
//   fileFilter,
//   limits: {
//     fileSize: 500 * 1024 * 1024, // 500 MB
//   },
// });


export const upload = multer({ storage: storage });

