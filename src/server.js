import bodyParser from 'body-parser';
import express from 'express';
import cors from 'cors';
import { router as imageRoutes } from './routes/imageRoutes.js';
import { router as tweetRoutes } from './routes/tweetRoutes.js';
import { router as authRoutes } from './routes/authRoutes.js';
import AWSXRay from 'aws-xray-sdk'
import { requiresAuth } from './middleware/requiresAuthMiddleware.js';
import { filterImageFromURL, deleteLocalFiles } from './util/utils.js';


(async () => {
  //Create an express application
  const app = express();
  app.use(cors());
  //default port to listen
  const port = process.env.PORT || 8080;

  //use middleware so post bodies are accessable as req.body
  app.use(bodyParser.json());
  app.use(express.urlencoded({ extended: true })) //for requests from forms-like data
  app.use(AWSXRay.express.openSegment('tweets-app'));
  // Root URI call
  app.get("/", (req, res) => {
    res.status(200).send("Welcome to the Cloud!");
  });

  app.get("/filteredimage", async (req, res) => {
    const { image_url } = req.query;
    if (!image_url) {
      return res.status(422).send("image_url is required");
    }
    try {
      const filterImagePath = await filterImageFromURL(image_url);
      res.sendFile(filterImagePath);
      res.on('finish', () => deleteLocalFiles([filterImagePath]));
    } catch (error) {
      res.status(500).send("Could not process image");
    }
  })

  app.use("/auth", authRoutes)
  app.use("/tweets", requiresAuth(), tweetRoutes)
  app.use("/images", requiresAuth(), imageRoutes)

  app.use(AWSXRay.express.closeSegment());
  // Start the Server
  app.listen(port, () => {
    console.log(`server running http://localhost:${port}`);
    console.log(`press CTRL+C to stop server`);
  });
})();
