import { store } from "../store";

export interface ReduxActionOption<T> {
  onSuccess?: (response: any, data?: T) => void;
  onFailure?: (error: any) => void;
  handleLoading?: (state: boolean) => void;
  onFinish?: () => void;
}

export interface ReduxAction {
  type: string;
  payload?: any;
}

export const getActionOptions = <T = any>(
  options: Partial<ReduxActionOption<T>> = {},
) => ({
  onSuccess: options.onSuccess || (() => {}),
  onFailure: options.onFailure || (() => {}),
  handleLoading: options.handleLoading || (() => {}),
  onFinish: options.onFinish || (() => {}),
});

export const getReduxState = (selector: (state: any) => any) => {
  try {
    const state = store.getState();
    return selector(state);
  } catch (error) {
    console.log(error);
    return null;
  }
};
