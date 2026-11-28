
const validateBlockedSlotId = (blockedSlotId) => {
    return (
        typeof blockedSlotId === "string" &&
        /^[1-9]\d*$/.test(blockedSlotId)
    );
};

const validateBlockedSlotInput = (data = {}) => {
    const errors = {};

    const {
        resourceId,
        startTime,
        endTime,
        reason
    } = data;

    // Validate optional Resource ID.
    if (
        resourceId !== undefined &&
        resourceId !== null &&
        (
            typeof resourceId !== "string" ||
            !/^[1-9]\d*$/.test(resourceId)
        )
    ) {
        errors.resourceId = "Resource ID must be a positive integer";
    }

    // Validate start time.
    const validStartTime =
        typeof startTime === "string" &&
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(startTime) &&
        !Number.isNaN(Date.parse(startTime));

    if (!validStartTime) {
        errors.startTime =
            "Start time must be a valid ISO 8601 datetime with timezone";
    }

    // Validate end time.
    const validEndTime =
        typeof endTime === "string" &&
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(endTime) &&
        !Number.isNaN(Date.parse(endTime));

    if (!validEndTime) {
        errors.endTime =
            "End time must be a valid ISO 8601 datetime with timezone";
    }

    // End time must be later than start time.
    if (
        validStartTime &&
        validEndTime &&
        Date.parse(startTime) >= Date.parse(endTime)
    ) {
        errors.endTime = "End time must be later than start time";
    }

    // Validate optional reason.
    if (
        reason !== undefined &&
        reason !== null &&
        typeof reason !== "string"
    ) {
        errors.reason = "Reason must be a string";
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

export {
    validateBlockedSlotId,
    validateBlockedSlotInput
};
