import {asyncHandler} from "../utils/asynchandler.js"
import {ApiError} from "../utils/ApiError.js"
import {User} from "../models/User.model.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import jwt from "jsonwebtoken"


const generateAccessAndRefreshToken = async(userId) => {
    try {
        const user = await User.findById(userId)
        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()

        user.refreshToken = refreshToken
        await user.save({validateBeforeSave : false})

        return {accessToken, refreshToken}

    } catch (error) {
        throw new ApiError(500, "Something went wrong while generating refresh and access token")
    }
}

const registerUser = asyncHandler( async (req ,res) => {
    // expect plaintext password from client
    const { username, password } = req.body
    const normalizedUsername = typeof username === "string" ? username.trim().toLowerCase() : "";
    const normalizedPassword = typeof password === "string" ? password : "";

    if (!normalizedUsername || !normalizedPassword) {
        throw new ApiError(400, "username and password are required")
    }
    if (normalizedUsername.length < 3 || normalizedUsername.length > 50) {
        throw new ApiError(400, "username must be between 3 and 50 characters")
    }
    if (normalizedPassword.length < 8) {
        throw new ApiError(400, "password must be at least 8 characters")
    }

    const existedUser = await User.findOne({ username: normalizedUsername })

    if(existedUser){
        throw new ApiError(409, "User with username already exists")
    }

    const user =  await User.create({
                        passwordHash : normalizedPassword,
                        username : normalizedUsername
                   })
    
    const createdUser = await User.findById(user._id).select( "-passwordHash -refreshToken")

    if(!createdUser) throw new ApiError(500, "Something went wrong while registering user")

    return res.status(201).json( new ApiResponse(200, createdUser, "User registered successfully") )


})


const loginUser = asyncHandler( async(req, res) => {
    const {username, password} = req.body
    const normalizedUsername = typeof username === "string" ? username.trim().toLowerCase() : "";

    if(!normalizedUsername || !password){
        throw new ApiError(400, "username and password are required")
    }

    const user = await User.findOne({username: normalizedUsername}).select("+passwordHash")

    if(!user){
        throw new ApiError(400, "user does not exist")
    }

    const isPasswordValid = await user.isPasswordCorrect(password)

    if(!isPasswordValid){
        throw new ApiError(401, "Invalid user credential")
    }

    const {accessToken, refreshToken} = await generateAccessAndRefreshToken(user._id)
    
    const loggedInUser = await User.findById(user._id).select("-passwordHash -refreshToken")

    const options = {
        httpOnly : true,
        secure : process.env.NODE_ENV === "production",
        sameSite : process.env.NODE_ENV === "production" ? "none" : "lax"
    }

    return res.status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(new ApiResponse(200, {user : loggedInUser, accessToken, refreshToken}, "User logged in successfully"))

}) 


const logoutUser = asyncHandler(async(req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set : {
                refreshToken : undefined
            }
        },
        {
            new : true
        }
    )

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
    }

    return res.status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged out"))
})

const refreshAccessToken = asyncHandler(async(req, res) => {
    const refreshToken = req.cookies?.refreshToken
    if (!refreshToken) throw new ApiError(401, "Refresh token is required")

    let decoded
    try {
        decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET)
    } catch {
        throw new ApiError(401, "Invalid or expired refresh token")
    }

    const user = await User.findById(decoded._id).select("+refreshToken")
    if (!user || user.refreshToken !== refreshToken) {
        throw new ApiError(401, "Refresh token has been revoked")
    }

    const tokens = await generateAccessAndRefreshToken(user._id)
    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
    }
    const loggedInUser = await User.findById(user._id).select("-passwordHash -refreshToken")

    return res.status(200)
        .cookie("accessToken", tokens.accessToken, options)
        .cookie("refreshToken", tokens.refreshToken, options)
        .json(new ApiResponse(200, { user: loggedInUser, accessToken: tokens.accessToken }, "Session refreshed"))
})


export {registerUser, loginUser, logoutUser, refreshAccessToken, generateAccessAndRefreshToken}