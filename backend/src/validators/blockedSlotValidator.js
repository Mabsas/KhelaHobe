
const getBangladeshDate = () => {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Dhaka",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(new Date());

    const values = Object.fromEntries(
        parts.map(({ type, value }) => [type, value])
    );

    return `${values.year}-${values.month}-${values.day}`;
};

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

    // Prevent blocked slots on past dates in Bangladesh.
    const today = getBangladeshDate();

    if (validStartTime && startTime.slice(0, 10) < today) {
        errors.startTime =
            "You cannot create blocked slots for past dates";
    }

    if (validEndTime && endTime.slice(0, 10) < today) {
        errors.endTime =
            "Blocked slot end date cannot be in the past";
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
