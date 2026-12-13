import { Activity, Team, User, Workout } from '../models/index.js';
import { Types } from 'mongoose';

type RequestObject = Record<string, unknown>;

function isRequestObject(input: unknown): input is RequestObject {
  return typeof input === 'object' && input !== null && !Array.isArray(input);
}

function serviceError(message: string, status: number) {
  return Object.assign(new Error(message), { status });
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!isRequestObject(input)) throw serviceError('Activity details are required', 400);
  const { userId, teamId, type, minutes } = input;
  if (typeof userId !== 'string' || !Types.ObjectId.isValid(userId)
    || typeof teamId !== 'string' || !Types.ObjectId.isValid(teamId)) {
    throw serviceError('Valid userId and teamId are required', 400);
  }
  if (typeof type !== 'string' || type.trim().length === 0
    || typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes < 1) {
    throw serviceError('A type and positive minutes are required', 400);
  }

  const [user, team] = await Promise.all([User.findById(userId), Team.findById(teamId)]);
  if (!user || !team) throw serviceError('The requested user or team was not found', 404);
  

  
  return Activity.create({
    user: user._id,
    team: team._id,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isRequestObject(input)) throw serviceError('Team details are required', 400);
  const { name, mascot } = input;
  const members = input.members === undefined ? [] : input.members;
  if (typeof name !== 'string' || name.trim().length === 0
    || typeof mascot !== 'string' || mascot.trim().length === 0
    || !Array.isArray(members)
    || !members.every((member): member is string => typeof member === 'string' && Types.ObjectId.isValid(member))) {
    throw serviceError('A name, mascot, and valid member IDs are required', 400);
  }

  const memberIds = [...new Set(members)];
  const foundMembers = await User.find({ _id: { $in: memberIds } }).select('_id').lean();
  if (foundMembers.length !== memberIds.length) throw serviceError('One or more team members were not found', 404);

  return Team.create({ name: name.trim(), mascot: mascot.trim(), members: memberIds });
}

export async function getLeaderboard() {
  const [teams, pointTotals] = await Promise.all([
    Team.find().lean(),
    Activity.aggregate<{ _id: Types.ObjectId; totalPoints: number }>([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);
  const pointsByTeam = new Map(pointTotals.map(({ _id, totalPoints }) => [_id.toString(), totalPoints]));
  return teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: pointsByTeam.get(team._id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((team, index) => ({ ...team, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) throw serviceError('User was not found', 404);

  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const goal = user.fitnessGoal?.trim();
  const recentType = recentActivity?.type.trim();
  let focus = goal || recentType;
  let workouts = focus ? await Workout.find({ focus }).sort({ title: 1 }).lean() : [];

  if (workouts.length === 0 && recentType && recentType !== focus) {
    focus = recentType;
    workouts = await Workout.find({ focus }).sort({ title: 1 }).lean();
  }

  if (!focus) return [];
  const reason = recentType
    ? `Based on your ${recentType} activity and ${focus} focus.`
    : `Based on your ${focus} fitness goal.`;
  return workouts.map((workout) => ({ ...workout, reason }));
}

export { User };
