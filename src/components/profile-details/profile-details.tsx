import React, { useCallback, useEffect, useMemo } from "react";
import { Button, EmailInput, PasswordInput } from "@ya.praktikum/react-developer-burger-ui-components";

import styles from "./profile-details.module.css";
import Input from "../input/input";
import { useAppDispatch, useAppSelector } from "../../hooks";
import useForm from "../../hooks/useForm";
import { getValuable, isObjectEmpty } from "../../utils/helpers";
import { updateUser } from "../../features/user/user-slice";
import { EMAIL_REGEX, NAME_REGEX, PASSWORD_REGEX } from "../../utils/contants";

export function ProfileDetails() {
  const dispatch = useAppDispatch();
  
  const { user, request } = useAppSelector((store) => store.user);

  const { values, setValues, handleChange, handleSubmit } = useForm({
    initialState: {
      name: "",
      email: "",
      password: "",
    },
    handleSubmit: () => {
      dispatch(updateUser(changedValues));
    },
    isValid: (values) => {
      return NAME_REGEX.test(values.name) && EMAIL_REGEX.test(values.email) && PASSWORD_REGEX.test(values.password);
    },
  });

  const changedValues = useMemo(() => {
    const changes = {
      name: values.name !== user?.name ? values.name : null,
      email: values.email !== user?.email ? values.email : null,
      password: values.password || null,
    };

    return getValuable(changes);
  }, [values, user?.email, user?.name]);

  const resetFormChanges = useCallback(() => {
    setValues({
      name: user?.name || "",
      email: user?.email || "",
      password: "",
    });
  }, [setValues, user]);

  useEffect(() => {
    if (user) {
      resetFormChanges();
    }
  }, [resetFormChanges, user]);

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      onReset={() => resetFormChanges()}
    >
      <h1 className={`${styles.title} text text_type_main-medium`}>Профиль</h1>
      <Input
        name="name"
        value={values.name}
        onChange={handleChange}
        onPointerEnterCapture={undefined}
        onPointerLeaveCapture={undefined}
        extraClass="mb-4"
        placeholder="Имя"
        disabled={request}
        autoComplete="off"
      />
      <EmailInput
        name="email"
        value={values.email}
        onChange={handleChange}
        isIcon={false}
        extraClass="mb-4"
        disabled={request}
        autoComplete="off"
      />
      <PasswordInput
        name="password"
        value={values.password}
        onChange={handleChange}
        extraClass="mb-4"
        disabled={request}
        autoComplete="off"
      />
      <div className={styles.actions}>
        <Button
          htmlType="submit"
          type="primary"
          size="medium"
          disabled={request || isObjectEmpty(changedValues)}
        >
          Сохранить
        </Button>
        <Button
          htmlType="reset"
          type="primary"
          size="medium"
          disabled={isObjectEmpty(changedValues)}
        >
          Отмена
        </Button>
      </div>
    </form>
  );
}

export default ProfileDetails;
