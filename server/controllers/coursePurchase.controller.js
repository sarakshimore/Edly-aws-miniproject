import { Course } from "../models/course.model.js";
import { CoursePurchase } from "../models/coursePurchase.model.js";
import { User } from "../models/user.model.js";
import { SNSClient, SubscribeCommand, PublishCommand } from "@aws-sdk/client-sns";

const url = process.env.FRONTEND_URL;
const snsClient = new SNSClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    sessionToken: process.env.AWS_SESSION_TOKEN, // Required for AWS Learner Lab
  },
});

const sendInvoiceWithFilterPolicy = async ({ email, courseName, price }) => {
  if (!process.env.SNS_TOPIC_ARN) {
    throw new Error("SNS_TOPIC_ARN is not configured.");
  }

  const filterPolicy = JSON.stringify({
    user_email: [email],
  });

  await snsClient.send(
    new SubscribeCommand({
      TopicArn: process.env.SNS_TOPIC_ARN,
      Protocol: "email",
      Endpoint: email,
      Attributes: {
        FilterPolicy: filterPolicy,
      },
      ReturnSubscriptionArn: true,
    })
  );

  // User MUST click the "Confirm Subscription" link in email before invoice delivery works.
  await snsClient.send(
    new PublishCommand({
      TopicArn: process.env.SNS_TOPIC_ARN,
      Subject: "Course Purchase Invoice",
      Message: `Thank you for purchasing ${courseName}. Total: $${price}.`,
      MessageAttributes: {
        user_email: {
          DataType: "String",
          StringValue: email,
        },
      },
    })
  );
};

export const processPurchase = async (req, res) => {
  try {
    const { email, courseName, price } = req.body;

    if (!email || !courseName || price === undefined) {
      return res.status(400).json({
        success: false,
        message: "email, courseName, and price are required.",
      });
    }

    await sendInvoiceWithFilterPolicy({ email, courseName, price });

    return res.status(200).json({
      success: true,
      message:
        "Purchase notification sent. Confirm the SNS email subscription to receive invoices.",
    });
  } catch (error) {
    console.log("processPurchase error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to process purchase notification.",
      error: error?.message,
    });
  }
};

export const createCheckoutSession = async (req, res) => {
  try {
    const userId = req.id;
    const { courseId } = req.body;

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: "Course not found!" });
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found!" });

    const existingPurchase = await CoursePurchase.findOne({
      userId,
      courseId,
      status: "completed",
    });

    if (existingPurchase) {
      return res.status(200).json({
        success: true,
        url: `${url}/course-progress/${courseId}`,
        message: "Course already purchased.",
      });
    }

    await sendInvoiceWithFilterPolicy({
      email: user.email,
      courseName: course.courseTitle,
      price: course.coursePrice,
    });

    await CoursePurchase.create({
      courseId,
      userId,
      amount: course.coursePrice,
      status: "completed",
      paymentMethod: "manual",
    });

    // Enroll user
    await User.findByIdAndUpdate(
      userId,
      { $addToSet: { enrolledCourses: course._id } },
      { new: true }
    );

    // Add enrolled student to the course
    await Course.findByIdAndUpdate(
      course._id,
      { $addToSet: { enrolledStudents: userId } },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      url: `${url}/course-progress/${courseId}`,
      message:
        "Purchase processed. Confirm SNS subscription email to receive invoices.",
    });
  } catch (error) {
    console.log("createCheckoutSession error:", {
      message: error?.message,
      name: error?.name,
      code: error?.code,
    });
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to create checkout session",
    });
  }
};

export const getCourseDetailWithPurchaseStatus = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.id;

    const course = await Course.findById(courseId)
      .populate({ path: "creator" })
      .populate({ path: "lectures" });

    const purchased = await CoursePurchase.findOne({
      userId,
      courseId,
      status: "completed",
    });
    console.log(purchased);

    if (!course) {
      return res.status(404).json({ message: "course not found!" });
    }

    return res.status(200).json({
      course,
      purchased: !!purchased,
    });
  } catch (error) {
    console.log(error);
  }
};

export const getAllPurchasedCourse = async (_, res) => {
  try {
    const purchasedCourse = await CoursePurchase.find({
      status: "completed",
    }).populate("courseId");
    if (!purchasedCourse) {
      return res.status(404).json({
        purchasedCourse: [],
      });
    }
    return res.status(200).json({
      purchasedCourse,
    });
  } catch (error) {
    console.log(error);
  }
};
