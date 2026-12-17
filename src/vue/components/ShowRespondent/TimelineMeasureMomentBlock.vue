<template>
  <div class="measure-moment object card">
    <h5>
      <div v-if="measureMoment.overviewUrl" data-v-baseline="" class="tooltip-container icon rightFloat"
           data-bs-toggle="tooltip" :data-bs-title="t('Summary')">
        <tool-tip :content="t('Summary')">
          <a @click="showDialog(measureMoment.overviewUrl)">
            <i class="fa fa-list-alt fa-fw" data-toggle="tooltip" data-placement="auto top"
               data-html="1" title="" :data-original-title="t('Summary')"></i>
          </a>
        </tool-tip>
      </div>
      {{ measureMoment.name }}
    </h5>
    <template v-for="(startDate, index) in tokens" :key="index">
      <timeline-start-date-block  v-if="'tokens' in startDate && startDate.tokens.length"
                                  :start-date="startDate" />
    </template>
  </div>
</template>
<script setup>

import { computed } from 'vue';
import useTokenRepository from '../../functions/tokenRepository';
import TimelineStartDateBlock from './TimelineStartDateBlock.vue';
import {useI18n} from "vue-i18n";
import ToolTip from '../Util/ToolTip.vue';

const props = defineProps({
  measureMoment: {
    type: Object,
    required: true,
  },
  showDialog: {
    type: Function,
    required: true,
  }
});

const { t } = useI18n();

const { groupByDate } = useTokenRepository();

const tokens = computed(() => groupByDate(props.measureMoment.tokens));

const showDialog = (url) => {
  const dialog = document.getElementById('inline-answers-dialog');
  const inline = document.getElementById('inline-answers-content');

  var parts = url.split("/");
  var round = parts[parts.length - 1];
  inline.innerHTML = "<h2>" + round + "</h2>Loading...";
  dialog.showModal();

  const request = new XMLHttpRequest();
  request.responseType = 'document';
  request.addEventListener('load', (event) => {
    const response = request.response;
    const newHtml = response.getElementById('overviewResult');
    if (newHtml) {
      inline.setHTMLUnsafe(newHtml.innerHTML);
    }
  });
  request.addEventListener('error', (event) => {
    console.log(event.error);
  });
  request.open('GET', url);
  request.send();
}
</script>
