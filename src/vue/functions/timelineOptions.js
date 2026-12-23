import {inject, provide, toRefs} from 'vue';

const timelineOptionsKey = Symbol('timelineOptions');

export const provideTimelineOptions = (props) => provide(timelineOptionsKey, toRefs(props));

const useTimelineOptions = () => inject(timelineOptionsKey);

export default useTimelineOptions;