import { app } from '@azure/functions';
import { getMeHandler, updateProfileHandler } from './functions/me';
import { submitAccessRequestHandler } from './functions/accessRequests';
import {
  createEventHandler,
  deleteEventHandler,
  listEventsHandler,
  updateEventHandler,
} from './functions/events';
import {
  listEventRegistrationsHandler,
  registerForEventHandler,
  unregisterFromEventHandler,
} from './functions/registrations';
import {
  admitMemberHandler,
  declineMemberHandler,
  listMembersHandler,
  setMemberAccessHandler,
  setMemberRoleHandler,
} from './functions/adminMembers';

app.http('getMe', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'me',
  handler: getMeHandler,
});

app.http('updateProfile', {
  methods: ['PUT'],
  authLevel: 'anonymous',
  route: 'me/profile',
  handler: updateProfileHandler,
});

app.http('submitAccessRequest', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'access-requests',
  handler: submitAccessRequestHandler,
});

app.http('eventsCollection', {
  methods: ['GET', 'POST'],
  authLevel: 'anonymous',
  route: 'events',
  handler: async (request) => {
    if (request.method === 'POST') return createEventHandler(request);
    return listEventsHandler(request);
  },
});

app.http('eventItem', {
  methods: ['PUT', 'DELETE'],
  authLevel: 'anonymous',
  route: 'events/{id}',
  handler: async (request) => {
    if (request.method === 'DELETE') return deleteEventHandler(request);
    return updateEventHandler(request);
  },
});

app.http('eventRegistration', {
  methods: ['POST', 'DELETE'],
  authLevel: 'anonymous',
  route: 'events/{id}/register',
  handler: async (request) => {
    if (request.method === 'DELETE') return unregisterFromEventHandler(request);
    return registerForEventHandler(request);
  },
});

app.http('eventRegistrationsList', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'events/{id}/registrations',
  handler: listEventRegistrationsHandler,
});

app.http('adminMembersList', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'members',
  handler: listMembersHandler,
});

app.http('adminMemberAdmit', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'members/admit',
  handler: admitMemberHandler,
});

app.http('adminMemberDecline', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'members/decline',
  handler: declineMemberHandler,
});

app.http('adminMemberRole', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'members/role',
  handler: setMemberRoleHandler,
});

app.http('adminMemberAccess', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'members/access',
  handler: setMemberAccessHandler,
});
