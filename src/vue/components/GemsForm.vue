<template>
  <div class="gems-form">
    <div class="form" v-if="structure !== null">
      <base-form :structure="structure" :form-type="formType" />
      <button class="btn btn-success" @click="submit" :disabled="submitting || !changes">
        {{ submitLabel }}
        <span v-if="submitting">
          &nbsp;<loading-screen v-if="submitting" size="1.25rem" color="white" />
        </span>
      </button>
      <span v-if="submitInfo !== null" class="submitMessage"
        :class="`text-${submitInfo.status}`">
        <font-awesome-icon :icon="submitInfo.icon" />
        {{submitInfo.message}}
      </span>
      <br />
      <!-- <div class="actionlink btn" @click="validate">validate</div><br /> -->
      <div class="mt-2">
        <button v-if="cancelUrl !== null" class="actionlink btn" @click="cancel">Cancel</button>
      </div>
    </div>
    <loading-screen v-if="loading" />
    <slot name="footer" :form-data="formData" />
  </div>
</template>
<script setup>
import {
  computed,
  nextTick,
  onMounted,
  provide,
  ref,
  watch,
} from 'vue';
import isEqual from 'lodash-es/isEqual';
import cloneDeep from 'lodash-es/cloneDeep';
import { library } from '@fortawesome/fontawesome-svg-core';
import { faCheck, faTimes } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';

import useGetModelRepository from '../functions/modelRepository';
import useGemsFormFunctions from '../functions/gemsFormFunctions';
import BaseForm from './GemsForm/BaseForm.vue';
import LoadingScreen from './Util/LoadingScreen.vue';

library.add(faCheck, faTimes);

const props = defineProps({
    apiUrl: {
      type: String,
      required: true,
    },
    endpoint: {
      type: String,
      required: true,
    },
    formType: {
      type: String,
      required: false,
      default: null,
    },
    locale: {
      type: String,
      required: false,
      default: 'en',
    },
    resource: {
      type: String,
      required: true,
    },
    edit: {
      required: false,
      default: false,
    },
    structure: {
      type: Object,
      default: null,
    },
    submitLabel: {
      type: String,
      default: 'Save',
    },
    afterSaveUrl: {
      type: String,
      required: false,
      default: null,
    },
    cancelUrl: {
      type: String,
      required: false,
      default: null,
    },
  });

const { getModelRepository } = useGetModelRepository();
const modelRepository = getModelRepository();

const formData = ref({});
const initialFormValues = ref(null);

const editId = ref(null);

const structure = ref(null);

const changes = ref(false);

const { getInitialFormValues, validation, validationRules, validate } = useGemsFormFunctions(structure, formData);
const serverValidation = ref({});

const getEndpointStructure = (async () => {
  if (props.structure !== null) {
    structure.value = props.structure;
  } else {
    const model = modelRepository.getEndpointModel(props.resource, props.endpoint);
    structure.value = await model.structure();
  }

  Object.keys(structure.value).forEach((key) => {
    if (!('label' in structure.value[key]) && !('elementClass' in structure.value[key])) {
      structure.value[key]['elementClass'] = 'hidden';
    }
  })

  if (props.edit === false) {
    formData.value = getInitialFormValues();
    initialFormValues.value = { ...formData.value };
  }
});

const getEditData = (async (editId) => {
  const model = modelRepository.getEndpointModel(props.resource, props.endpoint);
  const editData = await model.findById(editId);
  console.log('EDIT DATA!');
  console.log(editData);
  formData.value = editData;
  initialFormValues.value = cloneDeep(formData.value);
});

const loading = computed(() => {
  if (structure.value !== null && Object.keys(structure.value).length
    && (props.edit === false || Object.keys(formData.value).length > 0)) {
    return false;
  }
  return true;
});

const cancel = (() => {
  if (props.cancelUrl !== null) {
    window.location.href = props.cancelUrl;
  }
});

const getAfterSaveUrl = (url, variables) => {
  if (url === null) {
    return null;
  }
  let missing = false;
  const result = url.replace(/\{([a-zA-Z0-9_\-]+)}/g, (_, key) => {
    if (key in variables && variables[key] !== null) {
      return String(variables[key]);
    }
    missing = true;
    return `{${key}}`;
  });
  return missing ? null : result;
};

const submitting = ref(false);
const submitInfo = ref(null);

const submit = (async () => {
  submitting.value = true;
  validate();
  await nextTick();
  if (validation.value.$invalid === false) {
    const model = modelRepository.getEndpointModel(props.resource, props.endpoint);
    let response = null;
    if (editId.value === null) {
      response = await model.insert(formData.value);
    } else {
      response = await model.updateById(editId.value, formData.value);
    }
    if (response !== null && 'status' in response) {
      if (response.status === 201) {

        if ('newId' in response) {
          const keyNames = Object.values(structure.value).filter(item => item.key === true).map(item => item.name);
          if (response.newId.length === 1 && keyNames.length === 1 && keyNames[0] in formData.value) {
            editId.value = response.newId[0];
            formData.value[keyNames[0]] = response.newId[0];
          }
          // @TODO: multi key?
        }

        submitInfo.value = {
          icon: 'check',
          status: 'success',
        };

        const afterSaveUrl = getAfterSaveUrl(props.afterSaveUrl, formData.value);
        if (afterSaveUrl !== null) {
          setTimeout(() => {
            window.location.href = afterSaveUrl;
          }, 500)
        }

        initialFormValues.value = cloneDeep(formData.value);
        changes.value = false;

      } else {
        if ('error' in response.data && response.data.error === 'validation_error') {
          const serverValidationMessages = {};
          Object.keys(response.data.errors).forEach((fieldName) => {
            const fieldErrors = [];
            const fieldMessages = [];
            Object.keys(response.data.errors[fieldName]).forEach((errorName) => {
              fieldErrors.push({
                name: errorName,
                message: response.data.errors[fieldName][errorName],
              });
              fieldMessages.push(response.data.errors[fieldName][errorName]);
            });
            serverValidationMessages[fieldName] = {
              errors: fieldErrors,
              messages: fieldMessages,
            };
          });
          serverValidation.value = serverValidationMessages;
        }
        submitInfo.value = {
          icon: 'times',
          status: 'danger',
        };
      }
    }
  }
  submitting.value = false;
});

onMounted(() => {
  getEndpointStructure();
  if (props.edit !== false) {
    editId.value = props.edit;
    getEditData(props.edit);
  }

  watch(formData, (newData) => {
    console.log('CHANGES IN FORM DATA');
    console.log(newData);
    console.log(initialFormValues.value);
    if (isEqual(newData, initialFormValues.value)) {
      changes.value = false;
    } else {
      changes.value = true;
    }
  }, { deep: true });
});

provide('formData', formData);
provide('formType', props.formType);
provide('startData', initialFormValues);
provide('validation', validation);
provide('serverValidation', serverValidation);
provide('structure', structure);

</script>
