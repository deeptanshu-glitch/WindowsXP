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

    if([username, password].some( (field) => field?.trim() === "" )) {
        throw new ApiError(400, "username and password are required")
    }

    const existedUser = await User.findOne({ username })

    if(existedUser){
        throw new ApiError(409, "User with username already exists")
    }

    const user =  await User.create({
                        passwordHash : password,
                        username : username.toLowerCase()
                   })
    
    const createdUser = await User.findById(user._id).select( "-passwordHash -refreshToken")

    if(!createdUser) throw new ApiError(500, "Something went wrong while registering user")

    return res.status(201).json( new ApiResponse(200, createdUser, "User registered successfully") )


})


const loginUser = asyncHandler( async(req, res) => {
    const {username, password} = req.body

    if(!username || !password){
        throw new ApiError(400, "username and password are required")
    }

    const user = await User.findOne({username}).select("+passwordHash")

    if(!user){
        throw new ApiError(400, "user does not exist")
    }

    const isPasswordValid = await user.isPasswordCorrect(password)

    if(!isPasswordValid){
        throw new ApiError(401, "Invalid user credential")
    }

    const {accessToken, refreshToken} = await generateAccessAndRefreshToken(user._id)
    
    const token = jwt.sign(
    { id: user._id },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "1d" }
  );

  // 3️⃣ Set cookie HERE 👇
  res.cookie("token", token, {
    httpOnly: true,
    secure: true,
    sameSite: "none"
  });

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
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax"
    }

    return res.status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged out"))
})


export {registerUser, loginUser, logoutUser, generateAccessAndRefreshToken}