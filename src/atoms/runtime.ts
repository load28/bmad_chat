import { Layer, ManagedRuntime, Effect } from 'effect'

// Import all service layers here (uncomment as implemented)
// import { AuthServiceLive } from '@/services/AuthService'
// import { ChatServiceLive } from '@/services/ChatService'
// import { RoomServiceLive } from '@/services/RoomService'
// import { UserServiceLive } from '@/services/UserService'
// import { PresenceServiceLive } from '@/services/PresenceService'
// import { WebSocketServiceLive } from '@/services/WebSocketService'

// Combine all live layers (update as services are added)
// const MainLayer = Layer.mergeAll(
//   AuthServiceLive,
//   ChatServiceLive,
//   RoomServiceLive,
//   UserServiceLive,
//   PresenceServiceLive,
//   WebSocketServiceLive
// )

// Temporary empty layer until services are implemented
const MainLayer = Layer.empty

// Create managed runtime for running Effects
const runtime = ManagedRuntime.make(MainLayer)

/**
 * Run an Effect and return a Promise
 * Use this to execute Effect-based service calls
 */
export const runEffect = <A, E>(
  effect: Effect.Effect<A, E, never>
): Promise<A> => runtime.runPromise(effect)

/**
 * Run an Effect and handle the exit
 * Use this when you need to handle both success and failure
 */
export const runEffectExit = <A, E>(
  effect: Effect.Effect<A, E, never>
) => runtime.runPromiseExit(effect)

/**
 * Create an action function that runs an Effect
 * This is the pattern for atom actions
 */
export const makeAction = <Args extends unknown[], A, E>(
  effectFn: (...args: Args) => Effect.Effect<A, E, never>
) => {
  return async (...args: Args): Promise<A> => {
    return runEffect(effectFn(...args))
  }
}

export { runtime }
