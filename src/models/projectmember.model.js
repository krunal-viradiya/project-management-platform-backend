import mongoose, { Schema } from "mongoose";

import { AvailableUserRole, UserRolesEnum } from "../utils/constants";

const projectMemberSchema = new Schema(
	{
		user: {
			type: Schema.Types.ObjectId,
			ref: "User",
			requried: true,
		},
		project: {
			type: Schema.Types.ObjectId,
			ref: "Project",
			requried: true,
		},
		role: {
			type: String,
			enum: AvailableUserRole,
			default: UserRolesEnum.MEMBER,
		},
	},
	{ timestamps: true },
);

export const ProjectMember = mongoose.model(
	"ProjectMember",
	projectMemberSchema,
);
