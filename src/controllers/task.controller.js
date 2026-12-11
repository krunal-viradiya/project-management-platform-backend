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
import { Task } from "../models/task.model.js";
import { body } from "express-validator";

const getTasks = asyncHandler (async (req, res, next) => {
    const {projectId} = req.params
    
    const task = await Task.findById(projectId)

    if(!task) {
        throw new ApiError(401, "Task was not foun!")
    }

    const tasks = await Task.find({
        project: new mongoose.Types.ObjectId(projectId)
    }).populate("assignedTO", "avatar username fullNanme")

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                tasks,
                "Task fetched successfully!"
            )
        )
})

const createTask = asyncHandler (async (req, res, next) => {
    const { title, description, assignedTo, status } = req.body
    const {projectId} = body.params

    const project = await Project.findById(projectId)

    if(!project){
        throw new ApiError(401, "Project not found!")
    }

    const files = req.files || []

    const attachments = files.map((file) => {
        return {
            url: `${process.env.SERVER_URL}/images/${file.originalname}`,
            mimetype: file.mimetype,
            size: file.size
        }
    })

    const task = await Task.create({
        title,
        description,
        project: new mongoose.Types.ObjectId(projectId),
        assignedTo: assignedTo ? new mongoose.Types.ObjectId(assignedTo) : undefined, 
        status,
        assignedBy: new mongoose.Types.ObjectId(req.user._id),
        attachments
    })

    return res 
        .status(201)
        .json(
            new ApiResponse(
                201,
                task,
                "Task created successfully!"
            )
        )

})

const getTaskByID = asyncHandler (async (req, res, next) => {
    const { taskId } = req.params

    const task = await Task.aggregate(
        [
            {
                $match: {
                    _id: new mongoose.Types.ObjectId(taskId)
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "assignedTo",
                    foreignField: "_id",
                    as: "assignedTo",
                    pipeline: [
                        {
                            _id: 1,
                            username: 1,
                            fullName: 1,
                            avatar: 1
                        }
                    ]
                }
            },
            {
                $lookup: {
                    from: "subtasks",
                    localField: "_id",
                    foreignField: "task",
                    as: "subtasks",
                    pipeline: [
                        {
                            $lookup: {
                                from: "users",
                                localField: "createdBy",
                                foreignField: "_id",
                                as: "createdBy",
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
                            },
                        
                        },
                        {
                            $addFields: {
                                createdBy: {
                                    $arrayElemAt: ["$createdBy", 0]
                                }
                            }
                        }
                    ]
                }
            },
            {
                $addFields: {
                    assignedTo: {
                        $arrayElemAt: ["$assignedTo", 0]
                    }
                }
            }
        ]
    )

    if(!task || task.length === 0) {
        throw new ApiError(401, "Task was not found!")
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                task[0],
                "Task not found!"
            )
        )
})

const updateTask = asyncHandler (async (req, res, next) => {})

const deleteTask = asyncHandler (async (req, res, next) => {})

const createSubTask = asyncHandler (async (req, res, next) => {})

const updateSubTask = asyncHandler (async (req, res, next) => {})

const deleteSubTask = asyncHandler (async (req, res, next) => {})

export {
    getTasks,
    createTask,
    getTaskByID,
    updateTask,
    deleteTask,
    createSubTask,
    updateSubTask,
    deleteSubTask
}
