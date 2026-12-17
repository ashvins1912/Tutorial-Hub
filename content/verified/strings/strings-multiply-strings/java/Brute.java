import java.io.*;

public class Brute {
    static String add(String a, String b) {
        int i = a.length() - 1, j = b.length() - 1, carry = 0;
        StringBuilder digits = new StringBuilder();
        while (i >= 0 || j >= 0 || carry > 0) {
            int total = carry;
            if (i >= 0) total += a.charAt(i--) - '0';
            if (j >= 0) total += b.charAt(j--) - '0';
            digits.append((char) ('0' + total % 10));
            carry = total / 10;
        }
        String s = digits.reverse().toString().replaceFirst("^0+", "");
        return s.isEmpty() ? "0" : s;
    }

    static String solve(String num1, String num2) {
        String total = "0";
        int times = Integer.parseInt(num2);
        for (int t = 0; t < times; t++) total = add(total, num1);
        return total;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(solve(f[0], f[1])).append('\n');
        }
        System.out.print(out);
    }
}
