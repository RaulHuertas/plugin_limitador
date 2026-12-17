import { Plugin } from "@opencode/plugin"
import { PLUGIN_ID } from "./constants"
import { appendFileSync } from "node:fs"
import { BlockPeakHoursRpc } from "./rpc.js"

const START_HOUR = 12 // 4:00 PM
const END_HOUR = 13   // 8:00 PM

interface BlockProvidersOptions {
  start_hour?: number
  end_hour?: number
  blocked_providers?: string[]
}

function log(...args: unknown[]) {
    appendFileSync(
        "limitador-plugin-debug.log",
        "\udb85\ude9d"+args.map(String).join(" ") + "\n"
    )
}

function isBlockedProvider(providerID: string | undefined, blockedProviders: string[]): boolean {
    if (!providerID) return false
    const normalized = providerID.toLowerCase()
    //check if provideID contains "github" or starts with "github-"
    return blockedProviders.some((provider) => {
        const target = provider.toLowerCase()
        return normalized.includes(target)
    })
}

function isWithinBlockedWindow(startHour: number, endHour: number, date = new Date()): boolean {
    const hour = date.getHours()
    return hour >= startHour && hour < endHour
}

export default Plugin.define({
    id: PLUGIN_ID,
    async setup(ctx) {
        await ctx.storage.set("limitador.version", "1.0.0")
        const options = (ctx.options ?? {}) as BlockProvidersOptions
        const startHour = options.start_hour ?? 16
        const endHour = options.end_hour ?? 20
        const blockedProviders = options.blocked_providers ?? []
        const rpc = await ctx.rpc.register(BlockPeakHoursRpc, {})

        await ctx.session.hook("prompt", async (event) => {
            if (!isWithinBlockedWindow(startHour, endHour)) 
            {
                return
            }

            // Read the active model from the session
            const session = await ctx.session.get({ sessionID: event.sessionID })
            const providerID = session?.model?.providerID

            if (isBlockedProvider(providerID, blockedProviders)) {
                const message =  
                    `Model (${providerID}), blocked between ${startHour}:00 and ${endHour}:00. Please switch to another model using /models`
                await rpc.events.emit("blocked", { message })
                throw new Error(
                    message
                )
            }
        })


    },
})





