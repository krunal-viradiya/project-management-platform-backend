import { User } from "../models/user.model.js";
import { Project } from "../models/project.model.js";
import { ProjectNote } from "../models/note.model.js";
import { ProjectMember } from "../models/projectmember.model.js";
import { Subtask } from "../models/subtask.model.js";
import { ApiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ApiError } from "../utils/api-error.js";
import mongoose, { mongo } from "mongoose";
import { AvailableUserRole, UserRolesEnum } from "../utils/constants.js";
import { response } from "express";

const getProject = asyncHandler(async (req, res, next) => {
    const project = await ProjectMember.aggregate(
        [
            {
                $match: {
                    user: new mongoose.Types.ObjectId(req.user._id),
                }
            },
            {
                $lookup: {
                    from: "projects",
                    localField: "projects",
                    foreignField: "_id",
                    as: "projects",
                    pipeline : [
                        {
                            $lookup: {
                                from: "projectmembers",
                                localField: "_id",
                                foreignField: "projects",
                                as: "projectmembers"
                            }
                        },
                        {
                            $addFields: {
                                members: {
                                    $size: "$projectmembers"
                                }
                            }
                        }
                    ]
                }
            },
            {
                $unwind: "$project"
            },
            {
                $project: {
                    project:{
                        _id: 1,
                        name: 1,
                        description: 1,
                        members: 1,
                        createdAt: 1,
                        createdBy: 1
                    },
                    role: 1,
                    _id: 0
                }
            }
        ]
    )

    return res 
        .status(200)
        .json(
            new ApiResponse(
                200,
                project,
                "Project fetched successfully!"
            )
        )
});

const getProjectById = asyncHandler(async (req, res, next) => {
    const {projectId} = req.param

    const project = await Project.findById(projectId)

    if(!project){
        throw new ApiError(404, "Project not found!")
    }

    return res  
        .status(200)
        .json(
            new ApiResponse(
                200,
                project,
                "Project fatched successfully"
            )
        )
});

const createProject = asyncHandler(async (req, res, next) => {
    const {name, description} = req.body
    const project = await Project.create({
        name,
        description,
        createdBy: new mongoose.Types.ObjectId(req.user._id),
    });

    await ProjectMember.create({
        user: new mongoose.Types.ObjectId(req.user._id),
        project: new mongoose.Types.ObjectId(project._id),
        role: UserRolesEnum.ADMIN
    })

    return res
        .status(201)
        .json(
            new ApiResponse(
                201,
                project,
                "Project created successfully!"
            )
        )
});

const updateProject = asyncHandler(async (req, res, next) => {
    const {name, description,} = req.body
    const {projectId} = req.params

    const project = await Project.findByIdAndUpdate(
        projectId,
        {
            name, 
            description
        },
        {
            new: true
        }
    )

    if(!project) {
        throw new ApiError(404, "Project not found!")
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                project,
                "Project updated successfully!"
            )
        )
});

const deleteProject = asyncHandler(async (req, res, next) => {
    const {ProjectId} = req.params

    const project = await Project.findByIdAndDelete(ProjectId)

    if(!project) {
        throw new ApiError(401, "Project was not found1")
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                project,
                "Project deleted successfully!"
            )
        )

});

const addMembersToProject = asyncHandler(async (req, res, next) => {
    const {email, role} = req.body
    const {projectId} = req.param

    const user = await User.findOne({email})

    if(!user) {
        throw new ApiError(404, "User not found!")
    }

    await ProjectMember.findByIdAndUpdate(
        {
            user: new mongoose.Types.ObjectId(user._id),
            project: new mongoose.Types.ObjectId(projectId)
        },
        {
            user: new mongoose.Types.ObjectId(user._id),
            project: new mongoose.Types.ObjectId(projectId),
            role: role
        },
        {
            new: true,
            upsert: true
        }
    )

    return res
        .status(201)
        .json(
            new ApiResponse(
                201,
                {},
                "Project member added successfully!"
            )
        )
});

const getProjectMembers = asyncHandler(async (req, res, next) => {
    const {projectId} = req.param

    const project = await Project.findById({projectId})

    if(!project) {
        throw new ApiError(404, "Project was not found!")
    }

    const projectMember = await ProjectMember.aggregate(
        [
            {
                $match: {
                    project: new mongoose.Types.ObjectId(projectId)
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "user",
                    foreignField: "_id",
                    as: "user",
                    pipeline: [
                        {
                            $project: {
                                _id: 1,
                                username: 1,
                                fullName: 1,
                                avatar: 1
                            }
                        }
                    ]
                }
            },
            {
                $addFields: {
                    user: {
                        $arrayElemAt: ["$user", 0]
                    }
                }
            },
            {
                $project: {
                    project: 1,
                    user: 1,
                    role: 1,
                    createdAt: 1,
                    updatedAt: 1,
                    _id: 0
                }
            }
        ]
    )
    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                projectMember,
                "Project members fatched successfully"
            )
        )
});

const updateMemberRole = asyncHandler(async (req, res, next) => {
    const {projectId, userId} = req.param

    const {newRole} = req.body

    if(!AvailableUserRole.includes(newRole)) {
        throw new ApiError(400, "Invalid Role!")
    }


    let projectMember = await ProjectMember.findOne({
        project: new mongoose.Types.ObjectId(projectId),
        user: new mongoose.Types.ObjectId(userId)
    })

    if(!projectMember) {
        throw new ApiError(400, "Project member not found!")
    }

    projectMember = await ProjectMember.findByIdAndUpdate(
        projectMember._id,
        {
            role: newRole
        },
        {new : true}
    )

     if(!projectMember) {
        throw new ApiError(400, "Project member not found!")
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                projectMember,
                "Project member role udpated!"
            )
        )

});

const deleteMember = asyncHandler(async (req, res, next) => {
    const {userId, projectId} = req.body;

   let projectMember = await ProjectMember.findOne({
        project: new mongoose.Types.ObjectId(projectId),
        user: new mongoose.Types.ObjectId(userId)
    })

    if(!projectMember) {
        throw new ApiError(400, "Project member not found!")
    }

    projectMember = await ProjectMember.findByIdAndDelete(
        projectMember._id,
    )

    if(!projectMember) {
        throw new ApiError(400, "Project member not found!")
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                projectMember,
                "Project member deleted successfully!"
            )
        )

});


export {
    getProject,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
    addMembersToProject,
    getProjectMembers,
    updateMemberRole,
    deleteMember
}



