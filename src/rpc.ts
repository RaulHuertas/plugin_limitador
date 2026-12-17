import { Rpc } from "@opencode/plugin/rpc"

export const BlockPeakHoursRpc = Rpc.define({
  id: "block-github-peak-hours",
  methods: {},
  events: {
    blocked: {
      schema: {
        type: "object",
        properties: {
          message: { type: "string" },
        },
        required: ["message"],
        additionalProperties: false,
      },
    },
  },
})

