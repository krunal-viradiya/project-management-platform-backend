import Mailgen from "mailgen";
import nodemailer from "nodemailer";


const sendEmail = async (options) => {
    const mailGenerator  = new Mailgen({
        theme: "cerberus",
        product: {
            name: "Task Manager",
            link: "https://taskmanagerlink.com"
        }
    })

    const emailTextual =  mailGenerator.generatePlaintext(options.mailgenContent);
    const emailHtml =  mailGenerator.generate(options.mailgenContent);

    const transporter =  nodemailer.createTransport({
        host: process.env.MAILTRAP_SMTP_HOST,
        port: process.env.MAILTRAP_SMTP_PORT,
        auth: {
            user: process.env.MAILTRAP_SMTP_USER,
            pass: process.env.MAILTRAP_SMTP_PASS
        }
    })

    const mail = {
        from: "mail.taskmanager@mail.com",
        to: options.email,
        subject: options.subject,
        text: emailTextual,
        html: emailHtml
    }

    try {
        await transporter.sendMail(mail)
    } catch (error) {
        console.error("Email service failed silently, Make sure that you have provided your MAILTRAP credentials!");
    }
}


const emailVerificationMailgenContent = (username, verificationUrl) => {
    return {
        body: {
            name: username,
            intro: "Welcome to out app we are excited to have you on board!",
            action: {
                instructions: "To verify your email please click on the following button",
                button: {
                    color: "#1aae5a",
                    text: "verify your email",
                    link: verificationUrl  
                },
            },
            outro: "Need help, Or have questions? just reply this emial, we'd love to help"
        }
    }
}

const forgotPasswordMailgenContent = (username, passwordResetUrl) => {
    return {
        body: {
            name: username,
            intro: "We got a request to reset a password of your account!",
            action: {
                instructions: "To reset your password click on the following button or link!",
                button: {
                    color: "#1aae5a",
                    text: "Reset password",
                    link: passwordResetUrl
                },
            },
            outro: "Need help, Or have questions? just reply this emial, we'd love to help"
        }
    }
}

export {emailVerificationMailgenContent, forgotPasswordMailgenContent, sendEmail}