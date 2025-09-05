interface UseTemporaryFlag<T> {
    initial?: T,
    onTriggered?: T,
    timeout: number,
}

/**
 * Creates and manages a temporary flag that can switch its state for a specified duration.
 *
 * @param {Object} params - Configuration for the temporary flag.
 * @param {T} [params.initial=false] - The initial value of the flag.
 * @param {T} [params.onTriggered=true] - The value to set the flag to when triggered.
 * @param {number} params.timeout - The duration (in milliseconds) after which the flag reverts to its initial state.
 * @return {Object} An object containing the current state of the flag and a method to trigger the flag.
 * @return {Readonly<Ref<T>>} return.state - Read-only reference to the current state of the flag.
 * @return {Function} return.trigger - Function to trigger the flag to its temporary state.
 */
export function useTemporaryFlag<T = boolean>(params: UseTemporaryFlag<T>) {
    const state = ref(params.initial ?? false)

    function trigger() {
        state.value = params.onTriggered ?? true
        setTimeout(() => state.value = params.initial ?? false, params.timeout)
    }

    return {
        state: readonly(state),
        trigger,
    }
}