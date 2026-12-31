import { Router } from "express";
import { verifyJWT, optionalJWT } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
    createPlaylistSchema,
    editPlaylistSchema,
    playlistOrderSchema,
} from "../validators/index.js";
import { interactionLimiter } from "../middlewares/rateLimit.middleware.js";
import {
    createPlaylist,
    addToPlatlistToggel,
    getPlaylist,
    getMyPlaylists,
    getUserPlaylists,
    getUserPlaylistsWithNoteStatus,
    getPlaylistItems,
    isNotePresentInPlaylist,
    editPlaylist,
    editPlaylistItemOrder,
    deletePlaylist,
} from "../controllers/playlist.controller.js";


const router = Router();
//post
router.route("/create").post(
    interactionLimiter,
    verifyJWT,
    validate(createPlaylistSchema),
    createPlaylist
);

router.route("/add-to-playlist/:playlistId").post(
    interactionLimiter,
    verifyJWT,
    addToPlatlistToggel
);
//patch
router.route("/edit-playlist/:playlistId").patch(
    interactionLimiter,
    verifyJWT,
    validate(editPlaylistSchema),
    editPlaylist
);

router.route("/edit-playlist-item-order/:playlistId").patch(
    interactionLimiter,
    verifyJWT,
    validate(playlistOrderSchema),
    editPlaylistItemOrder
);
//get
router.route("/get-playlist/:playlistId").get(
    optionalJWT,
    getPlaylist
);

router.route("/get-my-playlists").get(
    verifyJWT,
    getMyPlaylists
);

router.route("/get-user-playlists/:userName").get(
    verifyJWT,
    getUserPlaylists
);

router.route("/get-playlist-items/:playlistId").get(
    optionalJWT,
    getPlaylistItems
);

router.route("/get-user-playlists-with-note-status/:noteId").get(
    verifyJWT,
    getUserPlaylistsWithNoteStatus
);

router.route("/is-note-present-in-playlist/:playlistId").get(
    verifyJWT,
    isNotePresentInPlaylist
);

//delete
router.route("/delete-playlist/:playlistId").delete(
    interactionLimiter,
    verifyJWT,
    deletePlaylist
);




export default router;


