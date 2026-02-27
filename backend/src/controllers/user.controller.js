import {asyncHandler} from "../utils/asyncHandler.js"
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
    const {username, passwordHash } = req.body

    if([username, passwordHash].some( (field) => field?.trim() === "" )) {
        throw new ApiError(400, "username is required")
    }

    const existedUser = await User.findOne({
        $or: [ {username} ]
    })

    if(existedUser){
        throw new ApiError(409, "User with email or username already exists")
    }

    const user =  await User.create({
                        passwordHash : passwordHash,
                        username : username.toLowerCase()
                   })
    
    const createdUser = await User.findById(user._id).select( "-password -refreshToken")

    if(!createdUser) throw new ApiError(500, "Something went wrong while registering user")

    return res.status(201).json( new ApiResponse(200, createdUser, "User registered successfully") )


})


const loginUser = asyncHandler( async(req, res) => {
    const {username, passwordHash} = req.body

    if(!username){
        throw new ApiError(400, "username or password is required")
    }

    const user = await User.findOne({username}).select("+passwordHash")

    if(!user){
        throw new ApiError(400, "user does not exist")
    }

    const isPasswordValid = await user.isPasswordCorrect(passwordHash)

    if(!isPasswordValid){
        throw new ApiError(401, "Invalid user crediantial")
    }

    const {accessToken, refreshToken} = await generateAccessAndRefreshToken(user._id)

    const loggedInUser = await User.findById(user._id).select("-passwordHash -refreshToken")

    const options = {
        httpOnly : true,
        secure : true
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
        httpOnly : true,
        secure : true
    }

    return res.status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged out"))
})


export {registerUser, loginUser, logoutUser, generateAccessAndRefreshToken}