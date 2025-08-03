"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteFromClerk = exports.current = exports.searchUsers = exports.updateImage = exports.generateUploadUrl = exports.updateUser = exports.createUser = exports.getUserById = exports.getUserByClerkId = exports.getAllUser = void 0;
exports.getCurrentUserOrThrow = getCurrentUserOrThrow;
exports.getCurrentUser = getCurrentUser;
var values_1 = require("convex/values");
var server_1 = require("./_generated/server");
exports.getAllUser = (0, server_1.query)({
    args: {},
    handler: function (ctx, args) { return __awaiter(void 0, void 0, void 0, function () {
        var users;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, ctx.db
                        .query('users').collect()];
                case 1:
                    users = _a.sent();
                    return [2 /*return*/, users];
            }
        });
    }); }
});
exports.getUserByClerkId = (0, server_1.query)({
    args: {
        clerkId: values_1.v.optional(values_1.v.string()),
    },
    handler: function (ctx, args) { return __awaiter(void 0, void 0, void 0, function () {
        var user, url;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, ctx.db
                        .query('users')
                        .filter(function (q) { return q.eq(q.field('clerkId'), args.clerkId); })
                        .unique()];
                case 1:
                    user = _a.sent();
                    if (!(user === null || user === void 0 ? void 0 : user.imageUrl) || user.imageUrl.startsWith('http')) {
                        return [2 /*return*/, user];
                    }
                    return [4 /*yield*/, ctx.storage.getUrl(user.imageUrl)];
                case 2:
                    url = _a.sent();
                    return [2 /*return*/, __assign(__assign({}, user), { imageUrl: url })];
            }
        });
    }); },
});
exports.getUserById = (0, server_1.query)({
    args: {
        userId: values_1.v.id('users'),
    },
    handler: function (ctx, args) { return __awaiter(void 0, void 0, void 0, function () {
        var user, url;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, ctx.db.get(args.userId)];
                case 1:
                    user = _a.sent();
                    if (!(user === null || user === void 0 ? void 0 : user.imageUrl) || user.imageUrl.startsWith('http')) {
                        return [2 /*return*/, user];
                    }
                    return [4 /*yield*/, ctx.storage.getUrl(user.imageUrl)];
                case 2:
                    url = _a.sent();
                    return [2 /*return*/, __assign(__assign({}, user), { imageUrl: url })];
            }
        });
    }); },
});
exports.createUser = (0, server_1.internalMutation)({
    args: {
        clerkId: values_1.v.string(),
        email: values_1.v.optional(values_1.v.string()),
        first_name: values_1.v.optional(values_1.v.string()),
        last_name: values_1.v.optional(values_1.v.string()),
        imageUrl: values_1.v.optional(values_1.v.string()),
        username: values_1.v.union(values_1.v.string(), values_1.v.null()),
        bio: values_1.v.optional(values_1.v.string()),
        websiteUrl: values_1.v.optional(values_1.v.string()),
        followersCount: values_1.v.number(),
    },
    handler: function (ctx, args) { return __awaiter(void 0, void 0, void 0, function () {
        var userId;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, ctx.db.insert('users', __assign(__assign({}, args), { username: args.username || "".concat(args.first_name).concat(args.last_name) }))];
                case 1:
                    userId = _a.sent();
                    return [2 /*return*/, userId];
            }
        });
    }); },
});
exports.updateUser = (0, server_1.mutation)({
    args: {
        _id: values_1.v.id('users'),
        bio: values_1.v.optional(values_1.v.string()),
        websiteUrl: values_1.v.optional(values_1.v.string()),
        profilePicture: values_1.v.optional(values_1.v.string()),
        pushToken: values_1.v.optional(values_1.v.string()),
    },
    handler: function (ctx, args) { return __awaiter(void 0, void 0, void 0, function () {
        var _id, rest;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, getCurrentUserOrThrow(ctx)];
                case 1:
                    _a.sent();
                    _id = args._id, rest = __rest(args, ["_id"]);
                    return [4 /*yield*/, ctx.db.patch(_id, rest)];
                case 2: return [2 /*return*/, _a.sent()];
            }
        });
    }); },
});
exports.generateUploadUrl = (0, server_1.mutation)(function (ctx) { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, getCurrentUserOrThrow(ctx)];
            case 1:
                _a.sent();
                return [4 /*yield*/, ctx.storage.generateUploadUrl()];
            case 2: return [2 /*return*/, _a.sent()];
        }
    });
}); });
exports.updateImage = (0, server_1.mutation)({
    args: { storageId: values_1.v.id('_storage'), _id: values_1.v.id('users') },
    handler: function (ctx, args) { return __awaiter(void 0, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, ctx.db.patch(args._id, {
                        imageUrl: args.storageId,
                    })];
                case 1:
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    }); },
});
exports.searchUsers = (0, server_1.query)({
    args: {
        search: values_1.v.string(),
    },
    handler: function (ctx, args) { return __awaiter(void 0, void 0, void 0, function () {
        var users, usersWithImage;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, ctx.db
                        .query('users')
                        .withSearchIndex('searchUsers', function (q) { return q.search('username', args.search); })
                        .collect()];
                case 1:
                    users = _a.sent();
                    return [4 /*yield*/, Promise.all(users.map(function (user) { return __awaiter(void 0, void 0, void 0, function () {
                            var url;
                            return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        if (!(user === null || user === void 0 ? void 0 : user.imageUrl) || user.imageUrl.startsWith('http')) {
                                            user.imageUrl;
                                            return [2 /*return*/, user];
                                        }
                                        return [4 /*yield*/, ctx.storage.getUrl(user.imageUrl)];
                                    case 1:
                                        url = _a.sent();
                                        user.imageUrl = url;
                                        return [2 /*return*/, user];
                                }
                            });
                        }); }))];
                case 2:
                    usersWithImage = _a.sent();
                    return [2 /*return*/, usersWithImage];
            }
        });
    }); },
});
// IDENTITY CHECK
// https://docs.convex.dev/auth/database-auth#mutations-for-upserting-and-deleting-users
exports.current = (0, server_1.query)({
    args: {},
    handler: function (ctx) { return __awaiter(void 0, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, getCurrentUser(ctx)];
                case 1: return [2 /*return*/, _a.sent()];
            }
        });
    }); },
});
exports.deleteFromClerk = (0, server_1.internalMutation)({
    args: { clerkUserId: values_1.v.string() },
    handler: function (ctx_1, _a) {
        return __awaiter(this, arguments, void 0, function (ctx, _b) {
            var user;
            var clerkUserId = _b.clerkUserId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, userByExternalId(ctx, clerkUserId)];
                    case 1:
                        user = _c.sent();
                        if (!(user !== null)) return [3 /*break*/, 3];
                        return [4 /*yield*/, ctx.db.delete(user._id)];
                    case 2:
                        _c.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        console.warn("Can't delete user, there is none for Clerk user ID: ".concat(clerkUserId));
                        _c.label = 4;
                    case 4: return [2 /*return*/];
                }
            });
        });
    },
});
function getCurrentUserOrThrow(ctx) {
    return __awaiter(this, void 0, void 0, function () {
        var userRecord;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, getCurrentUser(ctx)];
                case 1:
                    userRecord = _a.sent();
                    if (!userRecord)
                        throw new Error("Can't get current user");
                    return [2 /*return*/, userRecord];
            }
        });
    });
}
function getCurrentUser(ctx) {
    return __awaiter(this, void 0, void 0, function () {
        var identity;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, ctx.auth.getUserIdentity()];
                case 1:
                    identity = _a.sent();
                    if (identity === null) {
                        return [2 /*return*/, null];
                    }
                    return [4 /*yield*/, userByExternalId(ctx, identity.subject)];
                case 2: return [2 /*return*/, _a.sent()];
            }
        });
    });
}
function userByExternalId(ctx, externalId) {
    return __awaiter(this, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, ctx.db
                        .query('users')
                        .withIndex('byClerkId', function (q) { return q.eq('clerkId', externalId); })
                        .unique()];
                case 1: return [2 /*return*/, _a.sent()];
            }
        });
    });
}
