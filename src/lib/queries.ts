import { gql } from '@apollo/client';

export const GET_ME = gql`
  query GetMe {
    me {
      id
      email
      name
      avatarUrl
    }
  }
`;

export const GET_MY_ACCOUNTS = gql`
  query GetMyAccounts {
    myAccounts {
      id
      provider
      providerAccountId
      syncEnabled
      lastSyncedAt
      createdAt
    }
  }
`;

export const GET_MY_CALENDARS = gql`
  query GetMyCalendars($filter: CalendarFilterInput) {
    myCalendars(filter: $filter) {
      id
      providerCalendarId
      name
      color
      timezone
      isPrimary
      syncEnabled
      createdAt
    }
  }
`;

export const GET_MY_EVENTS = gql`
  query GetMyEvents($filter: EventFilterInput) {
    myEvents(filter: $filter) {
      id
      providerEventId
      title
      description
      startTime
      endTime
      location
      isAllDay
      isRecurring
      recurrenceRule
      attendees
    }
  }
`;

export const CONNECT_ACCOUNT = gql`
  mutation ConnectAccount($input: ConnectAccountInput!) {
    connectAccount(input: $input) {
      id
      provider
      providerAccountId
    }
  }
`;

export const DISCONNECT_ACCOUNT = gql`
  mutation DisconnectAccount($accountId: ID!) {
    disconnectAccount(accountId: $accountId)
  }
`;

export const SYNC_CALENDARS = gql`
  mutation SyncCalendars($accountId: ID) {
    syncCalendars(accountId: $accountId) {
      success
      eventsSynced
      error
    }
  }
`;